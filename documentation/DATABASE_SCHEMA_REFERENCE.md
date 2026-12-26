# Database Schema Reference

**Status:** Proposed PostgreSQL schema for the MVP and documented extension points. No schema has been deployed. Use reviewed migrations; adapt names only with corresponding API, RLS, Storage, and test updates.

## 1. Conventions

- PostgreSQL schema: `public`; identity references point to `auth.users(id)`.
- Primary keys are `uuid` with `gen_random_uuid()` defaults unless a composite key is stated.
- Persist timestamps as `timestamptz` in UTC. Use server/database timestamps for authoritative events.
- Text fields have explicit length limits and trimmed non-empty checks where appropriate.
- All application tables exposed through Supabase APIs have RLS enabled and default-deny policies.
- Never place trusted roles in `profiles`, `auth.users` user-editable metadata, or client-controlled JWT claims.

## 2. Tables and constraints

### `profiles`

One application profile per Auth user. Do not duplicate email/password data.

| Column | Type | Rule |
| --- | --- | --- |
| `user_id` | `uuid` | PK, FK `auth.users(id)`; account deletion is an explicit workflow, not a cascading delete |
| `display_name` | `text` | Required, trimmed, 1–80 characters |
| `preferred_language` | `text` | Required, `en` or `bn`, default `en` |
| `created_at`, `updated_at` | `timestamptz` | Required, database defaults |

Users can read and update only their own profile. Other users receive only a deliberate public/member projection, never contact or authentication data.

### `communities`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `slug` | `text` | Required, normalized, globally unique |
| `name` | `text` | Required, trimmed, 1–100 characters |
| `description` | `text` | Optional, max 2,000 characters |
| `visibility` | `text` | `public` or `private`; MVP creates `public` joinable communities |
| `join_mode` | `text` | MVP value `open`; request/invitation modes deferred |
| `created_by` | `uuid` | FK `profiles(user_id)` |
| `status` | `text` | `active` or `suspended`, default `active` |
| `created_at`, `updated_at` | `timestamptz` | Required |

Indexes: unique `slug`; `(status, visibility, name)` for public discovery if needed. Public visibility is limited to community summary fields.

### `community_members`

One current membership record per user/community; history is retained by status and timestamps rather than deleting on leave.

| Column | Type | Rule |
| --- | --- | --- |
| `community_id` | `uuid` | FK `communities(id)` |
| `user_id` | `uuid` | FK `profiles(user_id)` |
| `status` | `text` | `active`, `suspended`, or `left` |
| `joined_at` | `timestamptz` | Required |
| `left_at` | `timestamptz` | Nullable |

Primary key: `(community_id, user_id)`. Add indexes `(user_id, status, joined_at DESC)` and `(community_id, status)`.

Joining an open community is an authenticated operation. The user can join only as a member; clients cannot set a role or status to administrator/reviewer.

### `community_member_roles` (authorization support table)

Roles are separate from membership so grants are scoped, revocable, auditable, and can support multiple roles.

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `community_id`, `user_id` | `uuid` | Composite FK to `community_members(community_id,user_id)` |
| `role` | `text` | MVP role: `community_admin`; additional community roles require a future decision. Reviewers are assigned per task. |
| `granted_by` | `uuid` | FK `profiles(user_id)` |
| `granted_at` | `timestamptz` | Required |
| `revoked_at` | `timestamptz` | Nullable |

Partial unique index on `(community_id, user_id, role) WHERE revoked_at IS NULL`; index active roles by `(community_id, role, user_id)`. Community creation assigns the initial admin grant atomically through a trusted operation. Role insert/revoke is allowed only through authorization-checked operations; protect the last active admin.

### `tasks`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `community_id` | `uuid` | Required FK `communities(id)` |
| `created_by` | `uuid` | Required FK `profiles(user_id)` |
| `title` | `text` | Required, trimmed, 1–120 characters |
| `description` | `text` | Required, max 10,000 characters |
| `status` | `text` | `draft`, `published`, `closed`, `cancelled`, `archived` |
| `visibility` | `text` | Schema values `community`, `public`, `invite_only`; MVP only `community` |
| `capacity` | `integer` | Nullable, otherwise greater than zero |
| `starts_at`, `ends_at` | `timestamptz` | Nullable; if both set, `starts_at < ends_at` |
| `published_at`, `closed_at` | `timestamptz` | Nullable |
| `created_at`, `updated_at` | `timestamptz` | Required |

Indexes: `(community_id, status, published_at DESC)`; `(created_by, created_at DESC)`. MVP task rules are immutable after publishing except closing/cancelling; edits/version history are deferred.

### `task_assignments`

Explicit task-scoped reviewer assignments; task creator access is represented by `tasks.created_by`, not a client-supplied assignment.

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `task_id` | `uuid` | FK `tasks(id)` |
| `user_id` | `uuid` | FK `profiles(user_id)` |
| `role` | `text` | MVP value `reviewer` |
| `assigned_by` | `uuid` | FK `profiles(user_id)` |
| `assigned_at` | `timestamptz` | Required |
| `revoked_at` | `timestamptz` | Nullable |

Partial unique index on `(task_id, user_id, role) WHERE revoked_at IS NULL`; index `(task_id,user_id)` for active lookup. Retain revoked assignment rows and create a new row on reassignment. A reviewer must be an active member of the task's community. Changes go through authorized functions and create audit events.

### `task_participants` (required workflow support table)

| Column | Type | Rule |
| --- | --- | --- |
| `task_id` | `uuid` | FK `tasks(id)` |
| `user_id` | `uuid` | FK `profiles(user_id)` |
| `status` | `text` | `joined` or `withdrawn` |
| `joined_at` | `timestamptz` | Required |
| `withdrawn_at` | `timestamptz` | Nullable |

Primary key: `(task_id, user_id)`; index `(user_id, joined_at DESC)` and `(task_id, status)`. Join requires active community membership, published task, open date/capacity, and atomic capacity enforcement. Completion is derived from an approved submission, not a user-set status.

### `submissions`

One row per attempt; a resubmission after `changes_requested` creates a new attempt.

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `task_id`, `user_id` | `uuid` | Composite FK to `task_participants(task_id,user_id)` |
| `attempt_number` | `integer` | Required, greater than zero |
| `status` | `text` | `draft`, `submitted`, `changes_requested`, `approved`, `rejected`, `withdrawn` |
| `text_evidence` | `text` | Optional, max 10,000 characters |
| `created_at`, `updated_at` | `timestamptz` | Required |
| `submitted_at` | `timestamptz` | Nullable |

Unique `(task_id, user_id, attempt_number)`; partial unique `(task_id,user_id) WHERE status IN ('draft','submitted')`; index `(user_id, created_at DESC)` and `(task_id,status,submitted_at)`. Database operations allocate attempts and enforce valid transitions.

### `submission_attachments`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `submission_id` | `uuid` | FK `submissions(id)` |
| `uploaded_by` | `uuid` | FK `profiles(user_id)` |
| `storage_path` | `text` | Required, unique, server-generated |
| `media_type` | `text` | MVP allow-list: `image/jpeg`, `image/png`, `image/webp` |
| `byte_size` | `bigint` | `1..10485760` |
| `status` | `text` | `upload_pending`, `ready`, `deleted`; add `quarantined` if scanning is selected |
| `created_at`, `uploaded_at` | `timestamptz` | Required/nullable as appropriate |

At most 3 non-deleted attachments per submission, enforced transactionally. `uploaded_by` must equal the submission participant. The object exists only in the private `submission-evidence` bucket. Do not store public or permanent signed URLs.

### `reviews`

One immutable final decision per submission attempt.

| Column | Type | Rule |
| --- | --- | --- |
| `id` | `uuid` | PK |
| `submission_id` | `uuid` | Required FK `submissions(id)`, unique |
| `reviewer_id` | `uuid` | Required FK `profiles(user_id)` |
| `decision` | `text` | `approved`, `rejected`, `changes_requested` |
| `reason` | `text` | Required, trimmed, 1–2,000 characters |
| `created_at` | `timestamptz` | Required |

Index `(reviewer_id, created_at DESC)`. Insert and submission state update are atomic. No application role can update or delete a review; a correction is a separate audited administrative process, not a silent edit. Reviewer must be task creator or active assigned reviewer and must not equal submitter.

### `achievements` (future; not MVP)

`id uuid PK`, optional `community_id FK`, `name`, `description`, `criteria_version`, `active`, `created_at`. Do not store executable user-provided criteria. Unique scoped name/version as needed.

### `user_achievements` (future; not MVP)

`id uuid PK`, `user_id FK`, `achievement_id FK`, `criteria_version`, optional source submission, `awarded_at`; unique `(user_id, achievement_id, criteria_version)`. Award only through trusted logic.

### `point_transactions` (future; not MVP)

Append-only ledger: `id uuid PK`, `user_id FK`, `community_id FK`, optional `task_id FK`, optional `submission_id FK`, `amount integer`, `kind` (`award`, `reversal`, `adjustment`), unique `idempotency_key`, `created_by`, `reason`, `created_at`. Enforce valid sign/kind combinations and one award per source submission/scoring version. Corrections are compensating rows.

### `notifications`

`id uuid PK`, `user_id FK`, `kind`, `resource_type`, `resource_id`, minimal `payload jsonb`, `created_at`, nullable `read_at`. Index `(user_id, created_at DESC)` and `(user_id, read_at)`. Payload must not contain evidence, credentials, private report details, or signed URLs. MVP creates an in-app notification when a review commits.

### `reports` (future moderation; not MVP)

`id uuid PK`, `reporter_id FK`, nullable `target_task_id`, `target_submission_id`, or `target_user_id` (exactly one non-null), `category`, `details`, `status` (`open`, `in_review`, `resolved`, `dismissed`), `created_at`, `resolved_at`. Use checks to enforce exactly one target. Reporter identity/details are visible only to the reporter and authorized moderators. Add `community_id` for scoped moderation if needed.

### `audit_logs`

`id uuid PK`, nullable `actor_id FK`, nullable `community_id FK`, `action`, `resource_type`, nullable `resource_id uuid`, `outcome`, `request_id`, minimal `metadata jsonb`, `created_at`. Index `(community_id, created_at DESC)`, `(actor_id, created_at DESC)`, and `(resource_type, resource_id, created_at DESC)`. No application update/delete policy; do not store secrets, evidence, or free-text content.

## 3. Relationships

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : identifies
    PROFILES ||--o{ COMMUNITY_MEMBERS : joins
    COMMUNITIES ||--o{ COMMUNITY_MEMBERS : contains
    COMMUNITY_MEMBERS ||--o{ COMMUNITY_MEMBER_ROLES : grants
    COMMUNITIES ||--o{ TASKS : hosts
    PROFILES ||--o{ TASKS : creates
    TASKS ||--o{ TASK_ASSIGNMENTS : assigns_reviewers
    TASKS ||--o{ TASK_PARTICIPANTS : accepts
    PROFILES ||--o{ TASK_PARTICIPANTS : participates
    TASK_PARTICIPANTS ||--o{ SUBMISSIONS : submits
    SUBMISSIONS ||--o{ SUBMISSION_ATTACHMENTS : contains
    SUBMISSIONS ||--o| REVIEWS : receives
    PROFILES ||--o{ REVIEWS : reviews
    PROFILES ||--o{ NOTIFICATIONS : receives
    PROFILES ||--o{ AUDIT_LOGS : acts
```

## 4. State transitions

| Resource | Allowed MVP transitions | Enforcer |
| --- | --- | --- |
| Community | `active -> suspended`; restore only through an audited admin operation | Platform operations deferred; no client self-suspension as a moderation action |
| Membership | New `active`; `active -> left`; `active -> suspended`; restore by authorized admin | Join/leave/admin functions; role grant requires active membership |
| Task | `draft -> published -> closed -> archived`; `draft/published -> cancelled` | Publish/close/cancel operation checks community role and required fields; no edits after publish |
| Task participation | New `joined`; `joined -> withdrawn` | Atomic join checks task/community state and optional capacity |
| Submission attempt | `draft -> submitted -> approved/rejected/changes_requested`; `changes_requested` allows a new draft attempt; draft/submitted may become `withdrawn` only under rules | Submit/review operations validate actor and prior state |
| Review | One final decision per submission; immutable | Unique submission FK and authorized review function |

Rejected work is final for that attempt. Appeals, reviewer reassignment, reopening tasks, and changing published task rules are outside MVP and need explicit future transitions.

## 5. RLS and function requirements

Enable RLS and start with no policies. Minimum policy intent:

| Data | Read | Write |
| --- | --- | --- |
| `profiles` | Owner; narrowly projected display name for active members when needed | Owner may change display name/language only |
| `communities` | Public summary to guests; full member details to active members/admins | Creation through bootstrap operation; admins may update allowed fields |
| `community_members` | Own row; community admins see their community | Join/leave operation only; direct role/status writes denied |
| `community_member_roles` | User sees own grants; admins see scoped grants | Trusted grant/revoke operation only; never client-controlled role field |
| `tasks` | Active members of community see permitted task fields | Active community admins create drafts; creator or active community admin may publish/close through an authorized operation |
| `task_assignments` | Assigned reviewer and authorized community/task admins | Authorized assignment operation only |
| `task_participants` | Participant; task creator/reviewer sees only task-relevant roster | Join/withdraw own operation only |
| `submissions`, attachments | Participant owns; task creator/active reviewer sees submitted items in authorized task | Participant may create/submit own attempt; no direct state/status update |
| `reviews` | Submitter and authorized task/community operators | Authorized review operation; no update/delete |
| `notifications` | Recipient only | System/domain operation creates; recipient may set read state |
| `audit_logs` | Restricted operations readers only | Trusted database operations append; no client mutation |
| Future achievements/points/reports | Owner and scoped authorized readers | Trusted award/moderation operations only |

Never infer roles from profile fields or Auth user metadata. Any `SECURITY DEFINER` helper/RPC must derive the actor from `auth.uid()`, use fixed search path and qualified names, validate every relationship and state transition, have minimal execute grants, and be covered by adversarial tests. Test Storage policies separately; SQL RLS does not automatically authorize object access.

## 6. MVP versus deferred schema

MVP tables: `profiles`, `communities`, `community_members`, `community_member_roles`, `tasks`, `task_assignments`, `task_participants`, `submissions`, `submission_attachments`, `reviews`, `notifications`, `audit_logs`.

Deferred tables/features: `achievements`, `user_achievements`, `point_transactions`, `reports`, private/invitation task distribution, organizations, research exports, and task version history. Create these only when the matching feature is approved; do not add empty tables solely for speculative scale.

## 7. Deletion and referential behavior

Do not cascade deletion from an Auth identity/profile into submissions, reviews, point history, or audit records. Account deletion must run an explicit, authorized workflow that applies the approved retention/anonymization policy, removes or expires evidence objects, and then deletes or tombstones the profile before removing the Auth identity. Use restrictive foreign keys for durable records by default; use `ON DELETE SET NULL` only for actor references whose historical record must remain. Final retention periods and legal exceptions are production decisions.
