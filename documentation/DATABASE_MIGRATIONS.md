# Database Migrations

**Status:** Migration plan and validation notes. Migrations have not been applied to a remote database.

## 1. Migration order

```text
supabase/migrations/
  20261226140000_bhai_bhai_foundation.sql
  20261226140100_bhai_bhai_rls.sql
  20261226150000_bhai_bhai_community_tasks.sql
  20261226160000_bhai_bhai_participant_submissions.sql
```

Apply in filename order. Do not skip or reorder.

## 2. Foundation migration

`20261226140000_bhai_bhai_foundation.sql` creates:

- `profiles`
- `communities`
- `community_members`
- `community_member_roles`
- `tasks`
- `task_assignments`
- `task_participants`
- `submissions`
- `submission_attachments`
- `reviews`
- `notifications`
- `audit_logs`

It adds primary/foreign keys, enums by checked text statuses, uniqueness constraints, indexes, updated-at triggers, and the Auth profile trigger.

The migration does not create achievements, point ledgers, reports, organizations, invitations, or research tables. Those remain deferred.

## 3. RLS migration

`20261226140100_bhai_bhai_rls.sql` enables RLS on every application table and starts with default-deny behavior. It adds narrow read/update policies and helper functions:

- `is_active_community_member`
- `is_community_admin`
- `is_task_creator`
- `is_task_reviewer`

The helper functions are `SECURITY DEFINER`, use fixed empty `search_path`, derive actor identity from `auth.uid()`, and execute only as authenticated (no `PUBLIC` or anon execute grant).

It creates:

- `create_community`
- `join_community`

Both are fixed-search-path `SECURITY DEFINER` functions with explicit Auth identity checks. Ordinary clients cannot directly insert communities/membership/roles. Direct role assignment remains denied.

## 4. Rollback and review

Migrations are forward-only in normal operation. Before applying to a shared environment:

- Review with a second engineer.
- Back up the target.
- Apply to a disposable local/staging project first.
- Check constraints against current data.
- Test RLS and Auth with synthetic identities.
- Keep rejected or failed migration changes out of shared state.

A migration failure is not considered a successful partial database setup.

## 5. Validation commands

Where the Supabase CLI is installed:

```bash
supabase start
supabase db reset
supabase db lint
psql "$DATABASE_URL" -f supabase/tests/rls-verification.sql
```

These commands were not executed in this task unless the final report says otherwise.

## 6. Canonical relationship summary

Auth user → profile → community membership → community/task role.

Community → task → task participant → submission → attachment/review.

Notifications and audit logs are separate recipient/traceability records. RLS is not a substitute for server-side validation or database constraints.
