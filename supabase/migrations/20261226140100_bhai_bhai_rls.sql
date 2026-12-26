alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_member_roles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_participants enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_attachments enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.is_active_community_member(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.community_members cm
    where cm.community_id = p_community_id
      and cm.user_id = auth.uid()
      and cm.status = 'active'
  );
$$;

create or replace function public.is_community_admin(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.community_member_roles r
    join public.community_members cm
      on cm.community_id = r.community_id
     and cm.user_id = r.user_id
    where r.community_id = p_community_id
      and r.user_id = auth.uid()
      and r.role = 'community_admin'
      and r.revoked_at is null
      and cm.status = 'active'
  );
$$;

create or replace function public.is_task_creator(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tasks t
    where t.id = p_task_id
      and t.created_by = auth.uid()
  );
$$;

create or replace function public.is_task_reviewer(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.task_assignments a
    join public.tasks t on t.id = a.task_id
    join public.community_members cm
      on cm.community_id = t.community_id
     and cm.user_id = a.user_id
    where a.task_id = p_task_id
      and a.user_id = auth.uid()
      and a.role = 'reviewer'
      and a.revoked_at is null
      and cm.status = 'active'
  );
$$;

revoke execute on function public.is_active_community_member(uuid) from public, anon;
revoke execute on function public.is_community_admin(uuid) from public, anon;
revoke execute on function public.is_task_creator(uuid) from public, anon;
revoke execute on function public.is_task_reviewer(uuid) from public, anon;
grant execute on function public.is_active_community_member(uuid) to authenticated;
grant execute on function public.is_community_admin(uuid) to authenticated;
grant execute on function public.is_task_creator(uuid) to authenticated;
grant execute on function public.is_task_reviewer(uuid) to authenticated;

-- profiles
create policy profiles_select_own
on public.profiles for select
to authenticated
using (user_id = auth.uid());

create policy profiles_update_own
on public.profiles for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- communities
create policy communities_select_public
on public.communities for select
to anon, authenticated
using (
  status = 'active'
  and (
    visibility = 'public'
    or public.is_active_community_member(id)
  )
);

-- community_members
create policy community_members_select
on public.community_members for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_community_admin(community_id)
);

-- community_member_roles
create policy community_member_roles_select
on public.community_member_roles for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_community_admin(community_id)
);

-- tasks
create policy tasks_select_member
on public.tasks for select
to authenticated
using (
  public.is_active_community_member(community_id)
  and status != 'archived'
);

-- task_assignments
create policy task_assignments_select
on public.task_assignments for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_task_creator(task_id)
  or public.is_community_admin(
    (select t.community_id from public.tasks t where t.id = task_id)
  )
);

-- task_participants
create policy task_participants_select
on public.task_participants for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_task_creator(task_id)
  or public.is_task_reviewer(task_id)
);

-- submissions
create policy submissions_select_authorized
on public.submissions for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_task_creator(task_id)
  or public.is_task_reviewer(task_id)
);

-- attachments
create policy submission_attachments_select_authorized
on public.submission_attachments for select
to authenticated
using (
  exists (
    select 1
    from public.submissions s
    where s.id = submission_id
      and (
        s.user_id = auth.uid()
        or public.is_task_creator(s.task_id)
        or public.is_task_reviewer(s.task_id)
      )
  )
);

-- reviews
create policy reviews_select_authorized
on public.reviews for select
to authenticated
using (
  exists (
    select 1
    from public.submissions s
    where s.id = submission_id
      and (
        s.user_id = auth.uid()
        or public.is_task_creator(s.task_id)
        or public.is_task_reviewer(s.task_id)
      )
  )
);

-- notifications
create policy notifications_select_own
on public.notifications for select
to authenticated
using (user_id = auth.uid());

create policy notifications_update_own_read_state
on public.notifications for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create or replace function public.protect_notification_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind is distinct from old.kind
     or new.resource_type is distinct from old.resource_type
     or new.resource_id is distinct from old.resource_id
     or new.payload is distinct from old.payload
     or new.created_at is distinct from old.created_at
     or new.user_id is distinct from old.user_id
  then
    raise exception 'Only notification read state may be changed';
  end if;
  return new;
end;
$$;

create trigger notifications_protect_fields
before update on public.notifications
for each row execute function public.protect_notification_update();

-- audit logs are append-only through trusted SQL; no client insert/update/delete policy
create policy audit_logs_select_restricted
on public.audit_logs for select
to authenticated
using (
  actor_id = auth.uid()
  or (
    community_id is not null
    and public.is_community_admin(community_id)
  )
);

-- No application role may directly insert/update/delete profiles other than its own fields,
-- memberships, roles, tasks, submissions, attachments, reviews, notifications payloads,
-- or audit logs. Privileged mutations must use reviewed database functions.

create or replace function public.create_community(p_slug text, p_name text, p_description text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
  v_slug text;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  v_slug := lower(regexp_replace(btrim(p_slug), '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := trim(both '-' from v_slug);
  if char_length(v_slug) between 2 and 100 and char_length(btrim(p_name)) between 1 and 100 then
    null;
  else
    raise exception 'Invalid community name or slug';
  end if;
  if p_description is not null and char_length(p_description) > 2000 then
    raise exception 'Description is too long';
  end if;

  insert into public.communities (slug, name, description, visibility, join_mode, created_by)
  values (v_slug, btrim(p_name), p_description, 'public', 'open', v_user)
  returning id into v_id;

  insert into public.community_members (community_id, user_id, status)
  values (v_id, v_user, 'active');

  insert into public.community_member_roles
    (community_id, user_id, role, granted_by)
  values (v_id, v_user, 'community_admin', v_user);

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome, metadata)
  values
    (v_user, v_id, 'community.create', 'community', v_id, 'success',
     jsonb_build_object('slug', v_slug));

  return v_id;
end;
$$;

revoke execute on function public.create_community(text, text, text) from public, anon;
grant execute on function public.create_community(text, text, text) to authenticated;

create or replace function public.join_community(p_community_id uuid)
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

  if not exists (
    select 1 from public.communities c
    where c.id = p_community_id
      and c.status = 'active'
      and c.visibility = 'public'
      and c.join_mode = 'open'
  ) then
    raise exception 'Community is not open';
    end if;

  insert into public.community_members (community_id, user_id, status)
  values (p_community_id, v_user, 'active')
  on conflict (community_id, user_id) do update
  set status = 'active',
      joined_at = timezone('utc', now()),
      left_at = null
  where public.community_members.status = 'left';

  if exists (
    select 1 from public.community_members
    where community_id = p_community_id
      and user_id = v_user
      and status = 'suspended'
  ) then
    raise exception 'Membership is suspended';
  end if;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, p_community_id, 'community_member.join', 'community_member',
     p_community_id, 'success');
end;
$$;

revoke execute on function public.join_community(uuid) from public, anon;
grant execute on function public.join_community(uuid) to authenticated;
