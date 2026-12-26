# Community Guide

**Status:** Implementation guide for the community and membership MVP.

## Routes

- `/communities` — public discovery summary of active public communities.
- `/communities/new` — authenticated community creation form.
- `/communities/{id}` — community detail, membership action, and visible member tasks.
- `/communities/{id}/edit` — community administrator edit form.
- `/communities/{id}/tasks/new` — community administrator task creation form.
- `/dashboard/communities` — session user's community memberships.

The UI is not a source of authority. All routes and mutations still depend on Supabase session identity and RLS or security-definer database functions.

## Community creation

The browser sends name, normalized slug, and description to `POST /api/v1/communities`. The `create_community` PostgreSQL function:

1. Requires `auth.uid()`.
2. Normalizes and validates the slug.
3. Creates the public/open community.
4. Creates active member and community-admin records.
5. Appends an audit event.

The caller cannot supply `created_by`, membership status, or a role.

## Membership

`POST /api/v1/communities/{id}/membership` calls `join_community`. It requires an active public/open community and creates a member-only row. Rejoining after a left state is limited by the existing function.

`DELETE /api/v1/communities/{id}/membership` calls `leave_community`. The final active community administrator is protected and cannot leave. Direct client writes to membership and role tables are not permitted.

The community detail owner identification is the active community-admin role, not a client-supplied owner field.

## Management

Community name and description updates require the `community_admin` role through `update_community`. Unknown or unauthorized IDs return an implementation-safe error. The UI hides management actions, but database authorization is the authoritative check.

## Discovery and privacy

Public discovery reads only active public community summaries. Private/community detail membership and task visibility remain subject to RLS. A community detail page does not expose member or private task rows to unrelated users.
