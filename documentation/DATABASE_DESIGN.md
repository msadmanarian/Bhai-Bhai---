# Initial Relational Database Design

**Status:** Conceptual starting point for reviewed migrations; names and constraints may change after product decisions. This is not a deployed schema.

For implementation, use [Database Schema Reference](DATABASE_SCHEMA_REFERENCE.md) as the canonical MVP table/column and constraint proposal. It resolves the conceptual names below and separates workflow-critical tables from deferred features; this document remains the relationship, integrity, and RLS design overview.

## 1. Design principles

- Use UUID primary keys for externally referenced entities; use database-generated timestamps in UTC.
- Keep Supabase Auth identity separate from editable profile data.
- Represent roles as scoped grants and explicit assignments, not a single role on a user.
- Use foreign keys, uniqueness constraints, and transactions for integrity and race-sensitive behavior.
- Keep evidence object metadata separate from object bytes; use private storage.
- Preserve consequential decisions as append-only events.
- Use a ledger for points; do not store a mutable points balance as the only source of truth.
- Minimize personal and research data; define retention and deletion before production.

## 2. Entity relationship overview

```mermaid
erDiagram
    AUTH_USER ||--o| PROFILE : has
    AUTH_USER ||--o{ MEMBERSHIP : joins
    ORGANIZATION ||--o{ COMMUNITY : contains
    COMMUNITY ||--o{ MEMBERSHIP : grants
    COMMUNITY ||--o{ TASK : hosts
    AUTH_USER ||--o{ TASK : creates
    TASK ||--o{ INVITATION : issues
    AUTH_USER ||--o{ INVITATION : receives
    TASK ||--o{ PARTICIPATION : accepts
    AUTH_USER ||--o{ PARTICIPATION : joins
    PARTICIPATION ||--o{ SUBMISSION : has
    SUBMISSION ||--o{ EVIDENCE : references
    SUBMISSION ||--o{ REVIEW_EVENT : receives
    TASK ||--o{ REVIEW_ASSIGNMENT : assigns
    AUTH_USER ||--o{ REVIEW_ASSIGNMENT : reviews
    AUTH_USER ||--o{ POINT_LEDGER_ENTRY : earns
    TASK ||--o{ POINT_LEDGER_ENTRY : attributes
    COMMUNITY ||--o{ ACHIEVEMENT : defines
    AUTH_USER ||--o{ USER_ACHIEVEMENT : earns
    ACHIEVEMENT ||--o{ USER_ACHIEVEMENT : awards
    AUTH_USER ||--o{ REPORT : submits
    REPORT ||--o{ MODERATION_EVENT : receives
```

`AUTH_USER` represents the identity managed by Supabase Auth; it is not an application-owned table definition.

## 3. Proposed tables

| Table | Key fields and purpose |
| --- | --- |
| `profiles` | `user_id` PK/FK to auth identity; display name, optional locale/profile fields, language preference, timestamps. Keep sensitive contact/verification fields in the identity provider or a separately restricted table where possible. |
| `organizations` | ID, name, status, creator, timestamps. Administrative scope for one or more communities. |
| `communities` | ID, optional `organization_id`, name, description, visibility, status, creator, timestamps. |
| `memberships` | ID, `community_id`, `user_id`, status, joined/left timestamps; unique active membership per community/user. |
| `membership_roles` | Membership, role key, grantor, granted/revoked timestamps. Role keys initially include community admin and reviewer; participant access derives from membership/participation. Enforce one active grant per role/scope. |
| `tasks` | ID, optional `community_id`, `creator_user_id`, status, visibility, title/description, locale, eligibility, capacity, dates/time zone, evidence rules, review settings, current version, timestamps. |
| `task_versions` | Task ID, version number, immutable published rules/scoring/review snapshot, actor, timestamp, change summary. |
| `invitations` | Task, invitee or hashed destination as appropriate, inviter, token hash, status, expiry, accepted time. Do not store reusable plaintext invitation tokens. |
| `participations` | Task, user, status, joined/withdrawn times; unique task/user. Keep counters derived or transactionally maintained. |
| `submissions` | Participation, attempt/version number, status, text/link fields, submitted time, created/updated times. Define whether multiple attempts are allowed; preserve version history. |
| `evidence_objects` | Submission, storage bucket/key, media type, byte size, checksum where appropriate, upload state, uploader, retention/deletion state, timestamps. Do not store public URLs as durable authorization. |
| `review_assignments` | Task, reviewer, assigned by, assignment status, timestamps; scope and conflict rules. |
| `review_events` | Submission, reviewer, decision, reason/rubric result, event time, prior state reference. Append-only to ordinary application roles. |
| `point_ledger_entries` | User, task, submission/review reference, signed points delta, reason, scoring version, idempotency key, actor, created time. Unique key prevents duplicate awards. Corrections are compensating entries. |
| `achievements` | Optional community scope, criteria version, name/description, active state. Avoid storing executable untrusted rules. |
| `user_achievements` | User, achievement, award event/time, source reference; unique award per criterion/version where applicable. |
| `notifications` | User, event type, minimal payload/reference, read/delivery status, timestamps. Do not put evidence contents or secrets in payload. |
| `reports` | Reporter, subject type/ID, category, description, status, created time. Restrict reporter identity and report content to authorized moderators. |
| `moderation_events` | Report/subject, moderator, action, reason code, event time, appeal reference. Append-only. |
| `audit_events` | Actor, action, resource type/ID, outcome, timestamp, minimal metadata, request correlation ID. Restrict access and define retention; avoid sensitive payloads. |
| `consent_records` | User, purpose/policy version, choice, timestamp, collection channel, withdrawal time. Do not infer consent from a generic account creation. |

Tables may be consolidated or expanded only after access patterns and retention requirements are understood. Keep public display data separate from private operational data when that simplifies RLS.

## 4. State models

Suggested task states: `draft -> published -> paused -> published -> closed -> archived`. Define valid transitions and who may perform each transition; cancellation should be explicit and notify participants.

Suggested participation states: `joined -> withdrawn` or `joined -> completed`; completion is derived from the accepted submission policy and should not be confused with a user-controlled status.

Suggested submission states: `draft -> submitted -> changes_requested -> submitted -> approved | rejected | withdrawn`. An appeal should be a related workflow/event, not silently overwrite the original review. Exact retry and resubmission rules remain open.

Each transition should be validated against task state, actor permission, and prior state. Use database constraints or a single authoritative transaction/function where concurrency could create invalid transitions.

## 5. Relationships, constraints, and indexes

- Enforce unique `(community_id, user_id)` active membership and `(task_id, user_id)` participation.
- Enforce unique task version number per task.
- Enforce a unique point-award idempotency key and appropriate unique reference for one award per approved submission/scoring rule.
- Enforce that evidence references a submission owned by the associated participation; consider composite foreign keys or transaction validation.
- Add indexes for public task discovery (status/visibility/deadline/category as needed), participant task history, reviewer queue, and report queue.
- Use full-text/trigram or language-aware search only after evaluating Bangla and English quality on representative queries.
- Partition high-volume event/audit data only when measured volumes justify it and retention rules are clear.
- Use check constraints for nonnegative capacities, valid date ranges, and permitted status values.

## 6. Access-control outline

Enable RLS on tables exposed to client queries. Default deny, then add narrowly scoped policies:

- Public visitors: only published public task fields and explicitly public community/profile fields.
- Participants: own profile, participation, submission, evidence metadata, decisions, notifications, and ledger entries; no other user's private records.
- Creators: tasks they own and task-scoped operational data needed to manage/review, excluding self-approval.
- Reviewers: only explicitly assigned task submissions/evidence and related task rules; write review events only when assigned and eligible.
- Community administrators: memberships, community configuration, and aggregate data within their community; no broad evidence access by default.
- Organization administrators: scoped organization/community management; no cross-organization reads.
- Platform operators: separate trusted path, narrowly granted and audited.

Do not rely on RLS policies that require broad recursive role lookups without testing for recursion, performance, or policy bypass. Test access as every role and as an unauthenticated user. Storage policies must enforce the same ownership and task/reviewer relationships.

## 7. Deletion, retention, and research separation

- Define a lifecycle for accounts, evidence, submissions, reports, audit events, backups, and notification records.
- Support user deletion while documenting which records may be retained in minimized or pseudonymized form for integrity, safety, or legal obligations.
- Delete storage objects as well as database references; test orphan cleanup and retries.
- Research exports should be generated into a separate, access-controlled data environment, minimized and de-identified where appropriate, and governed by consent and ethics review.
- Do not use production evidence for model training or research by default.

## 8. Canonical MVP naming and deferrals

The schema reference is authoritative for MVP names. It maps the earlier conceptual names as follows: `memberships` → `community_members`; `membership_roles` → `community_member_roles`; `participations` → `task_participants`; `evidence_objects` → `submission_attachments`; `review_events` → immutable `reviews`; `point_ledger_entries` → future `point_transactions`; `audit_events` → `audit_logs`. The older conceptual `organizations`, `invitations`, `task_versions`, `moderation_events`, and `consent_records` are not MVP tables. Add them only with an approved feature and matching access/retention design.

The MVP does not award points or achievements. Personal activity history is derived from approved submissions; the point and achievement entities in the schema reference are future extension points.
