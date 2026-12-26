# Community and Task Feature Test Results

**Status:** Verification plan and execution report. Live integration checks were not executed without a Supabase project and credentials.

## Executed checks

| Check | Result |
| --- | --- |
| Strict TypeScript | Passed after community/task query shape corrections |
| ESLint | Passed after server-page purity restructuring; the final lint rerun passed before the final availability-label cleanup |
| Production build | Passed after community/task routes and API handlers were added; 19 routes/pages generated |
| SQL migration application | Not executed |
| Supabase authentication test | Not executed |
| Community creation/listing | Not executed against a live database |
| Membership join/leave | Not executed against a live database |
| Task CRUD/status transitions | Not executed against a live database |
| Join/leave capacity and duplicate tests | Not executed against a live database |
| Unauthorized/cross-community access | Not executed against a live database |

Do not represent these as passing integration or security tests.

## Static validation coverage

The implementation includes server-side Zod validation for:

- Community name, slug, and description
- Task title, description, capacity, start date, and deadline
- ISO date ordering
- UUID route resource IDs

Route Handlers require a same-origin request and verified Supabase session except public discovery reads. Mutations call PostgreSQL functions; ownership and role checks do not come from browser fields.

## Required live tests

Execute with synthetic identities in a disposable Supabase project:

1. Create Community A and Community B.
2. Verify creator has only one scoped community-admin role.
3. Join/leave Community A and verify no role is inferred.
4. Verify direct role and task table writes fail.
5. Verify a member cannot create/edit/publish/close another owner's task.
6. Verify a community admin can manage tasks in the community.
7. Verify a creator cannot edit a task after cross-community changes or state transitions.
8. Create capacity 1 and join with two synthetic users concurrently.
9. Verify duplicate join and withdrawn rejoin behavior.
10. Verify joining before start, after deadline, full, closed, and cancelled tasks.
11. Verify Community B users cannot discover or join Community A private tasks.
12. Verify audit logs receive community/task/participation events.

## Schema changes

This task adds:

- `20261226150000_bhai_bhai_community_tasks.sql`

It adds no table columns or new tables. It adds server-controlled functions for:

- Community leave/update
- Task create/update/status
- Task join/leave

Apply after the foundation and RLS migrations in filename order.
