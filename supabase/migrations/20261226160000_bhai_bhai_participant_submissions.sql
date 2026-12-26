-- Participant submission workflow for Task 06.
-- Evidence remains private. Ordinary clients cannot create or update submission state.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'submission-evidence',
  'submission-evidence',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

alter table public.submissions enable row level security;
alter table public.submission_attachments enable row level security;

create or replace function public.create_submission(
  p_task_id uuid,
  p_text_evidence text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_task public.tasks%rowtype;
  v_attempt integer;
  v_submission_id uuid;
  v_latest_status text;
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
    raise exception 'Task is not accepting submissions';
  end if;
  if v_task.ends_at is not null
     and timezone('utc', now()) > v_task.ends_at then
    raise exception 'Task deadline has passed';
  end if;
  if not exists (
    select 1
    from public.task_participants tp
    where tp.task_id = p_task_id
      and tp.user_id = v_user
      and tp.status = 'joined'
  ) then
    raise exception 'Active task participation required';
  end if;
  if p_text_evidence is not null
     and char_length(p_text_evidence) > 10000 then
    raise exception 'Written evidence is too long';
  end if;

  if exists (
    select 1
    from public.submissions s
    where s.task_id = p_task_id
      and s.user_id = v_user
      and s.status in ('draft', 'submitted')
  ) then
    raise exception 'An active submission already exists';
  end if;

  select s.status
  into v_latest_status
  from public.submissions s
  where s.task_id = p_task_id
    and s.user_id = v_user
  order by s.attempt_number desc
  limit 1;

  if v_latest_status is not null
     and v_latest_status != 'changes_requested' then
    raise exception 'A new submission attempt is not permitted';
  end if;

  select coalesce(max(s.attempt_number), 0) + 1
  into v_attempt
  from public.submissions s
  where s.task_id = p_task_id
    and s.user_id = v_user;

  insert into public.submissions
    (task_id, user_id, attempt_number, status, text_evidence)
  values
    (p_task_id, v_user, v_attempt, 'draft',
     nullif(btrim(p_text_evidence), ''))
  returning id into v_submission_id;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'submission.create', 'submission',
     v_submission_id, 'success');

  return v_submission_id;
end;
$$;

revoke execute on function public.create_submission(uuid, text) from public, anon;
grant execute on function public.create_submission(uuid, text) to authenticated;

create or replace function public.create_submission_attachment(
  p_submission_id uuid,
  p_media_type text,
  p_byte_size bigint
)
returns table (attachment_id uuid, storage_path text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_submission public.submissions%rowtype;
  v_attachment_id uuid;
  v_storage_path text;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select * into v_submission
  from public.submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found';
  end if;
  if v_submission.user_id != v_user then
    raise exception 'Submission ownership required';
  end if;
  if v_submission.status != 'draft' then
    raise exception 'Submission is not editable';
  end if;
  if p_media_type not in ('image/jpeg', 'image/png', 'image/webp') then
    raise exception 'Unsupported evidence type';
  end if;
  if p_byte_size not between 1 and 10485760 then
    raise exception 'Evidence size is invalid';
  end if;
  if (
    select count(*)
    from public.submission_attachments sa
    where sa.submission_id = p_submission_id
      and sa.status != 'deleted'
  ) >= 3 then
    raise exception 'Attachment limit reached';
  end if;

  v_attachment_id := gen_random_uuid();
  v_storage_path := v_user::text || '/' || p_submission_id::text || '/' || v_attachment_id::text;

  insert into public.submission_attachments
    (id, submission_id, uploaded_by, storage_path, media_type, byte_size, status)
  values
    (v_attachment_id, p_submission_id, v_user, v_storage_path,
     p_media_type, p_byte_size, 'upload_pending');

  return query
  select v_attachment_id, v_storage_path;
end;
$$;

revoke execute on function public.create_submission_attachment(uuid, text, bigint) from public, anon;
grant execute on function public.create_submission_attachment(uuid, text, bigint) to authenticated;

create or replace function public.submit_submission(p_submission_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_submission public.submissions%rowtype;
  v_task public.tasks%rowtype;
  v_ready_attachment_count integer;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select * into v_submission
  from public.submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found';
  end if;
  if v_submission.user_id != v_user then
    raise exception 'Submission ownership required';
  end if;
  if v_submission.status != 'draft' then
    raise exception 'Submission is not pending';
  end if;

  select * into v_task
  from public.tasks
  where id = v_submission.task_id
  for update;

  if v_task.status != 'published' then
    raise exception 'Task is not accepting submissions';
  end if;
  if v_task.ends_at is not null
     and timezone('utc', now()) > v_task.ends_at then
    raise exception 'Task deadline has passed';
  end if;
  if not exists (
    select 1
    from public.task_participants tp
    where tp.task_id = v_submission.task_id
      and tp.user_id = v_user
      and tp.status = 'joined'
  ) then
    raise exception 'Active task participation required';
  end if;

  select count(*)
  into v_ready_attachment_count
  from public.submission_attachments sa
  where sa.submission_id = p_submission_id
    and sa.status = 'ready';

  if (v_submission.text_evidence is null or char_length(btrim(v_submission.text_evidence)) = 0)
     and v_ready_attachment_count = 0 then
    raise exception 'Written evidence or an uploaded image is required';
  end if;

  update public.submissions
  set status = 'submitted',
      submitted_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
  where id = p_submission_id;

  insert into public.audit_logs
    (actor_id, community_id, action, resource_type, resource_id, outcome)
  values
    (v_user, v_task.community_id, 'submission.submit', 'submission',
     p_submission_id, 'success');
end;
$$;

revoke execute on function public.submit_submission(uuid) from public, anon;
grant execute on function public.submit_submission(uuid) to authenticated;

create or replace function public.mark_submission_attachment_ready(
  p_attachment_id uuid,
  p_storage_path text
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

  update public.submission_attachments sa
  set status = 'ready',
      uploaded_at = timezone('utc', now())
  where sa.id = p_attachment_id
    and sa.uploaded_by = v_user
    and sa.storage_path = p_storage_path
    and sa.status = 'upload_pending'
    and exists (
      select 1
      from public.submissions s
      where s.id = sa.submission_id
        and s.user_id = v_user
        and s.status = 'draft'
    );

  if not found then
    raise exception 'Attachment is not ready to finalize';
  end if;
end;
$$;

revoke execute on function public.mark_submission_attachment_ready(uuid, text) from public, anon;
grant execute on function public.mark_submission_attachment_ready(uuid, text) to authenticated;

drop policy if exists "submission evidence insert" on storage.objects;
create policy "submission evidence insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'submission-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "submission evidence owner read" on storage.objects;
create policy "submission evidence owner read"
on storage.objects for select
to authenticated
using (
  bucket_id = 'submission-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "submission evidence owner update" on storage.objects;
create policy "submission evidence owner update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'submission-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'submission-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "submission evidence owner delete" on storage.objects;
create policy "submission evidence owner delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'submission-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);
