create extension if not exists pgcrypto;

create table public.profiles (
  user_id uuid primary key references auth.users(id),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'bn')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(btrim(slug)) and char_length(slug) between 2 and 100),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text check (description is null or char_length(description) <= 2000),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  join_mode text not null default 'open' check (join_mode in ('open')),
  created_by uuid not null references public.profiles(user_id),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id),
  status text not null default 'active' check (status in ('active', 'suspended', 'left')),
  joined_at timestamptz not null default timezone('utc', now()),
  left_at timestamptz,
  primary key (community_id, user_id),
  check ((status = 'left' and left_at is not null) or (status != 'left'))
);

create table public.community_member_roles (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null,
  user_id uuid not null,
  role text not null check (role in ('community_admin')),
  granted_by uuid not null references public.profiles(user_id),
  granted_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz,
  foreign key (community_id, user_id)
    references public.community_members(community_id, user_id)
);

create unique index community_member_roles_one_active
  on public.community_member_roles (community_id, user_id, role)
  where revoked_at is null;
create index community_member_roles_lookup
  on public.community_member_roles (community_id, role, user_id)
  where revoked_at is null;

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  description text not null check (char_length(description) <= 10000),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'closed', 'cancelled', 'archived')),
  visibility text not null default 'community'
    check (visibility in ('community', 'public', 'invite_only')),
  capacity integer check (capacity is null or capacity > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check ((starts_at is null and ends_at is null) or (starts_at is not null and ends_at is not null and starts_at < ends_at))
);

create table public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id),
  role text not null default 'reviewer' check (role = 'reviewer'),
  assigned_by uuid not null references public.profiles(user_id),
  assigned_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz
);

create unique index task_assignments_one_active
  on public.task_assignments (task_id, user_id, role)
  where revoked_at is null;
create index task_assignments_lookup
  on public.task_assignments (task_id, user_id)
  where revoked_at is null;

create table public.task_participants (
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id),
  status text not null default 'joined' check (status in ('joined', 'withdrawn')),
  joined_at timestamptz not null default timezone('utc', now()),
  withdrawn_at timestamptz,
  primary key (task_id, user_id),
  check ((status = 'withdrawn' and withdrawn_at is not null) or (status = 'joined'))
);
create index task_participants_user_history
  on public.task_participants (user_id, joined_at desc);
create index task_participants_task_status
  on public.task_participants (task_id, status);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null,
  user_id uuid not null,
  attempt_number integer not null check (attempt_number > 0),
  status text not null default 'draft'
    check (status in ('draft', 'submitted', 'changes_requested', 'approved', 'rejected', 'withdrawn')),
  text_evidence text check (text_evidence is null or char_length(text_evidence) <= 10000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  submitted_at timestamptz,
  foreign key (task_id, user_id)
    references public.task_participants(task_id, user_id)
);

create unique index submissions_attempt_unique
  on public.submissions (task_id, user_id, attempt_number);
create unique index submissions_one_pending
  on public.submissions (task_id, user_id)
  where status in ('draft', 'submitted');
create index submissions_user_history
  on public.submissions (user_id, created_at desc);
create index submissions_review_queue
  on public.submissions (task_id, status, submitted_at);

create table public.submission_attachments (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(user_id),
  storage_path text not null unique,
  media_type text not null
    check (media_type in ('image/jpeg', 'image/png', 'image/webp')),
  byte_size bigint not null check (byte_size between 1 and 10485760),
  status text not null default 'upload_pending'
    check (status in ('upload_pending', 'ready', 'deleted', 'quarantined')),
  created_at timestamptz not null default timezone('utc', now()),
  uploaded_at timestamptz
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.submissions(id) on delete restrict,
  reviewer_id uuid not null references public.profiles(user_id),
  decision text not null check (decision in ('approved', 'rejected', 'changes_requested')),
  reason text not null check (char_length(btrim(reason)) between 1 and 2000),
  created_at timestamptz not null default timezone('utc', now())
);
create index reviews_reviewer_history
  on public.reviews (reviewer_id, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  kind text not null,
  resource_type text,
  resource_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  read_at timestamptz
);
create index notifications_recipient
  on public.notifications (user_id, created_at desc);
create index notifications_unread
  on public.notifications (user_id, read_at);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(user_id),
  community_id uuid references public.communities(id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  outcome text not null,
  request_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);
create index audit_logs_community
  on public.audit_logs (community_id, created_at desc);
create index audit_logs_actor
  on public.audit_logs (actor_id, created_at desc);
create index audit_logs_resource
  on public.audit_logs (resource_type, resource_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger communities_updated_at before update on public.communities
for each row execute function public.set_updated_at();
create trigger tasks_updated_at before update on public.tasks
for each row execute function public.set_updated_at();
create trigger submissions_updated_at before update on public.submissions
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_name text;
begin
  requested_name := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '');
  if requested_name is null then
    requested_name := split_part(coalesce(new.email, 'User'), '@', 1);
  end if;
  requested_name := left(requested_name, 80);

  insert into public.profiles (user_id, display_name, preferred_language)
  values (
    new.id,
    requested_name,
    case when new.raw_user_meta_data ->> 'preferred_language' = 'bn' then 'bn' else 'en' end
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_auth_user() from public;
revoke execute on function public.handle_new_auth_user() from anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();
