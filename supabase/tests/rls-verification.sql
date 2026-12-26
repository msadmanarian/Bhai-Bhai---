-- Manual RLS verification for a Supabase local test project.
-- Run with a test database role that can create synthetic auth identities,
-- or execute through the Supabase SQL editor after inserting test auth users.
-- This script intentionally does not claim pass/fail until executed.

begin;

-- Test identities are injected by local setup.
-- Example in Supabase SQL Editor:
-- select set_config('request.jwt.claim.sub', '<uuid>', true);
-- set role authenticated;

do $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from public.submissions;

  if v_count < 0 then
    raise exception 'Verifier bootstrap failed';
  end if;
end;
$$;

-- 1. Unauthenticated: anon must see only public community summaries.
set role anon;
do $$
begin
  if exists (
    select 1
    from public.community_members
  ) then
    raise exception 'Anon can read community memberships';
  end if;
end;
$$;
reset role;

-- 2. Direct role writes must be denied.
set role authenticated;
do $$
begin
  begin
    insert into public.community_member_roles
      (community_id, user_id, role, granted_by)
    select id, auth.uid(), 'community_admin', auth.uid()
    from public.communities
    limit 1;
    raise exception 'Authenticated user could directly insert a community role';
  exception
    when insufficient_privilege then
      null;
  end;
end;
$$;
reset role;

-- 3. Add project-specific assertions for cross-community membership,
-- profile update ownership, task reviewer assignment, and self-review prevention.
-- Execute a separate session with a real JWT for each synthetic actor.

rollback;
