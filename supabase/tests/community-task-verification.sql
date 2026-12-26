-- Verification outline for community/task lifecycle behavior.
-- This is not a claim that any assertion passed.
-- Execute against disposable synthetic identities.

begin;

-- 1. Creator/bootstrap
-- select public.create_community('synthetic-a', 'Synthetic A', null);
-- assert one active community_members row and one community_admin role.

-- 2. Direct privilege writes must fail
-- set role authenticated;
-- insert into public.community_member_roles (...) values (...);
-- insert/update public.tasks should not be possible without a policy or function.

-- 3. Community membership
-- User B calls public.join_community(A).
-- assert active membership and no role.
-- Repeated join must not create duplicate membership or a role.

-- 4. Task lifecycle
-- User A calls public.create_task(A, ...).
-- verify draft status.
-- User B cannot update/publish/close/cancel.
-- User A publishes and edits/close/cancel is correct.

-- 5. Participation/capacity
-- Set capacity 1.
-- User B joins successfully.
-- User C concurrent join must fail or end at capacity 1.
-- Repeated joins for B must not create duplicate participation.
-- User B leave sets withdrawn and permits no second joined row.

-- 6. Availability
-- Joining closed/cancelled/deadline-passed/future-start tasks must fail.

-- 7. Isolation
-- User in Community B cannot read Community A task or participant details.

rollback;
