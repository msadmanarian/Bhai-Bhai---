-- Community and task lifecycle operations for Task 05.
-- These functions are the only supported mutations for ownership and participation
-- outside of profile/notification updates. All functions derive the actor from auth.uid().

create or replace function public.leave_community(p_community_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_admin_count integer;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select count(*)
  into v_admin_count
  from public.community_member_roles r
  join public.community_members cm
    on cm.community_id = r.community_id
   and cm.user_id = r.user_id
  where r.community_id = p_community_id
    and r.role = 'community_admin'
    and r.revoked_at is null
    and cm.status = 'active';

  if exists (
    select 1
    from public.community_member_roles r
    where r.community_id = p_community_id
      and r.user_id = v_user
      and r.role = 'community_admin'
      and r.revoked_at is null
  ) and v_admin_count <= 1 then
    raise exception 'The final community administrator cannot leave';
  end if;

  update public.community_members
  set status = 'left',
      left_at = timezone('utc', now())
  where community_id = p_community_id
    and user_id = v_user
    and status = 'active';

  if not found then
    raise exception 'Active membership not found';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, p_community_id, 'community_member.leave', 'community_member',
     p_community_id, 'success');
end;
$$;

revoke execute on function public.leave_community(uuid) from public, anon;
grant execute on function public.leave_community(uuid) to authenticated;

create or replace function public.update_community(
  p_community_id uuid,
  p_name text,
  p_description text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  if not public.is_community_admin(p_community_id) then
    raise exception 'Community administrator permission required';
  end if;
  if char_length(btrim(p_name)) between 1 and 100
     and (p_description is null or char_length(p_description) <= 2000) then
    null;
  else
    raise exception 'Invalid community values';
  end if;

  update public.communities
  set name = btrim(p_name),
      description = p_description,
      updated_at = timezone('utc', now())
  where id = p_community_id
    and status = 'active';

  if not found then
    raise exception 'Community is unavailable';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, p_community_id, 'community.update', 'community',
     p_community_id, 'success');
end;
$$;

revoke execute on function public.update_community(uuid, text, text) from public, anon;
grant execute on function public.update_community(uuid, text, text) to authenticated;

create or replace function public.create_task(
  p_community_id uuid,
  p_title text,
  p_description text,
  p_capacity integer,
  p_starts_at timestamptz,
  p_ends_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  if not public.is_community_admin(p_community_id) then
    raise exception 'Community administrator permission required';
  end if;
  if char_length(btrim(p_title)) between 1 and 120
     and char_length(btrim(p_description)) between 1 and 10000
     and (p_capacity is null or p_capacity > 0)
     and (
       (p_starts_at is null and p_ends_at is null)
       or (p_starts_at is not null and p_ends_at is not null and p_starts_at < p_ends_at)
     ) then
    null;
  else
    raise exception 'Invalid task values';
  end if;

  insert into public.tasks
    (community_id, created_by, title, description, status, visibility,
     capacity, starts_at, ends_at)
  values
    (p_community_id, v_user, btrim(p_title), p_description, 'draft', 'community',
     p_capacity, p_starts_at, p_ends_at)
  returning id into v_task_id;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, p_community_id, 'task.create', 'task', v_task_id, 'success');

  return v_task_id;
end;
$$;

revoke execute on function public.create_task(uuid, text, text, integer, timestamptz, timestamptz) from public, anon;
grant execute on function public.create_task(uuid, text, text, integer, timestamptz, timestamptz) to authenticated;

create or replace function public.update_task(
  p_task_id uuid,
  p_title text,
  p_description text,
  p_capacity integer,
  p_starts_at timestamptz,
  p_ends_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task public.tasks%rowtype;
  v_joined_count integer;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  select * into v_task from public.tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.status not in ('draft', 'published') then
    raise exception 'Task is no longer editable';
  end if;
  if v_task.created_by != v_user and not public.is_community_admin(v_task.community_id) then
    raise exception 'Task editing permission required';
  end if;
  if char_length(btrim(p_title)) between 1 and 120
     and char_length(btrim(p_description)) between 1 and 10000
     and (p_capacity is null or p_capacity > 0)
     and (
       (p_starts_at is null and p_ends_at is null)
       or (p_starts_at is not null and p_ends_at is not null and p_starts_at < p_ends_at)
     ) then
    null;
  else
    raise exception 'Invalid task values';
  end if;

  select count(*)
  into v_joined_count
  from public.task_participants
  where task_id = p_task_id
    and status = 'joined';
  if p_capacity is not null and v_joined_count > p_capacity then
    raise exception 'Capacity cannot be lower than current participation';
  end if;

  update public.tasks
  set title = btrim(p_title),
      description = p_description,
      capacity = p_capacity,
      starts_at = p_starts_at,
      ends_at = p_ends_at,
      updated_at = timezone('utc', now())
  where id = p_task_id;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'task.update', 'task', p_task_id, 'success');
end;
$$;

revoke execute on function public.update_task(uuid, text, text, integer, timestamptz, timestamptz) from public, anon;
grant execute on function public.update_task(uuid, text, text, integer, timestamptz, timestamptz) to authenticated;

create or replace function public.set_task_status(p_task_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task public.tasks%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  select * into v_task from public.tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.created_by != v_user and not public.is_community_admin(v_task.community_id) then
    raise exception 'Task management permission required';
  end if;

  if p_status = 'published' then
    if v_task.status != 'draft' then
      raise exception 'Only a draft task can be published';
    end if;
    update public.tasks
    set status = 'published',
        published_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
    where id = p_task_id;
  elsif p_status = 'closed' then
    if v_task.status not in ('draft', 'published') then
      raise exception 'Task is not closable';
    end if;
    update public.tasks
    set status = 'closed',
        closed_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
    where id = p_task_id;
  elsif p_status = 'cancelled' then
    if v_task.status not in ('draft', 'published') then
      raise exception 'Task is not cancellable';
    end if;
    update public.tasks
    set status = 'cancelled',
        closed_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
    where id = p_task_id;
  else
    raise exception 'Unsupported task status';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'task.status_change', 'task', p_task_id,
     'success');
end;
$$;

revoke execute on function public.set_task_status(uuid, text) from public, anon;
grant execute on function public.set_task_status(uuid, text) to authenticated;

create or replace function public.join_task(p_task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task public.tasks%rowtype;
  v_joined_count integer;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select * into v_task
  from public.tasks
  where id = p_task_id
  for update;

  if not found then
    raise exception 'Task not found';
  end if;
  if v_task.status != 'published' then
    raise exception 'Task is not available';
  end if;
  if v_task.starts_at is not null and timezone('utc', now()) < v_task.starts_at then
    raise exception 'Task has not started';
  end if;
  if v_task.ends_at is not null and timezone('utc', now()) > v_task.ends_at then
    raise exception 'Task deadline has passed';
  end if;
  if not public.is_active_community_member(v_task.community_id) then
    raise exception 'Active community membership required';
  end if;

  select count(*)
  into v_joined_count
  from public.task_participants
  where task_id = p_task_id
    and status = 'joined';

  if v_task.capacity is not null and v_joined_count >= v_task.capacity then
    raise exception 'Task is full';
  end if;

  insert into public.task_participants (task_id, user_id, status)
  values (p_task_id, v_user, 'joined')
  on conflict (task_id, user_id) do nothing;

  if not found then
    raise exception 'You have already joined or withdrawn from this task';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'task_participant.join', 'task',
     p_task_id, 'success');
end;
$$;

revoke execute on function public.join_task(uuid) from public, anon;
grant execute on function public.join_task(uuid) to authenticated;

create or replace function public.leave_task(p_task_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task public.tasks%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  select * into v_task from public.tasks where id = p_task_id;
  if not found then
    raise exception 'Task not found';
  end if;

  update public.task_participants
  set status = 'withdrawn',
      withdrawn_at = timezone('utc', now())
  where task_id = p_task_id
    and user_id = v_user
    and status = 'joined';

  if not found then
    raise exception 'Active participation not found';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'task_participant.leave', 'task',
     p_task_id, 'success');
end;
$$;

revoke execute on function public.leave_task(uuid) from public, anon;
grant execute on function public.leave_task(uuid) to authenticated;
