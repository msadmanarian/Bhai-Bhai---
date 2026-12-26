# API Contract

**Status:** Proposed same-origin JSON contract for the MVP. Route handlers do not exist yet. Supabase Auth endpoints remain owned by Supabase Auth and are not reimplemented here.

## 1. Common rules

- Base path: `/api/v1`; all routes use HTTPS in deployed environments.
- Business mutations use Next.js App Router Route Handlers. Do not duplicate them as Server Actions or permit direct client table writes.
- Authenticated routes require a valid Supabase Auth cookie session. Derive the actor from the verified session; never accept `user_id`, role, or `created_by` as authorization input.
- Use request-scoped Supabase clients carrying the user's JWT and publishable key so RLS applies. No service-role key in web request handlers.
- Browser mutations require same-origin `Origin` validation, JSON content type where applicable, safe cookie settings, and no state-changing `GET` routes.
- Request bodies are runtime-validated and length/enum/size bounded. Dates are ISO 8601 UTC strings. Responses use JSON and UTF-8.
- Mutations are authorized both in the route/service boundary and in the database operation/RLS policy. Database constraints remain authoritative for uniqueness and state transitions.
- Return only the fields permitted for the caller. Inaccessible private resources may return `404` to avoid confirming their existence.

## 2. Error shape

```json
{
  "error": {
    "code": "invalid_state",
    "message": "This task is not accepting participants.",
    "fields": {},
    "request_id": "opaque-correlation-id"
  }
}
```

`fields` is optional and contains safe field-specific validation messages. Never return SQL errors, stack traces, tokens, object keys, or internal provider details. Success responses are the resource or operation result, not an `{error: null}` envelope.

| Status | Meaning |
| --- | --- |
| `400` | Malformed JSON or invalid route/query syntax |
| `401` | Missing, invalid, or expired authentication |
| `403` | Authenticated actor lacks permission |
| `404` | Resource is absent or intentionally undiscoverable |
| `409` | Conflict, duplicate state transition, capacity reached, already reviewed |
| `413` | Upload exceeds configured byte limit |
| `415` | Unsupported content type |
| `422` | Well-formed request fails domain validation |
| `429` | Rate limit exceeded |
| `500` | Unexpected error; response includes request ID only |

## 3. Authentication

Registration, sign-in, sign-out, verification, and recovery use Supabase Auth through the supported client/SSR flow. Auth callback routes exchange/refresh the session and redirect only to validated same-origin paths. After registration, create the minimal `profiles` row using the authenticated identity. Repeated profile initialization must be safe and cannot change roles.

Initial sign-in method: email/password. Email verification is required for production; do not silently disable it if email delivery is not configured. Phone/SMS auth is deferred.

`GET /api/v1/me/profile`

- Authenticated; returns only the caller's profile fields.

`PUT /api/v1/me/profile`

- Authenticated. Request: `{ "display_name": "1..80 characters", "preferred_language": "en|bn" }`.
- Upserts/updates only the session user's profile; role, user ID, and account state are not accepted. Repeating the same request is safe.

## 4. MVP endpoints

### Community discovery and membership

`GET /api/v1/communities?query=&limit=&cursor=`

- Public; returns only active communities marked public and their summary fields.
- Bounded pagination; no membership roster or user contact information.
- MVP query can be name/slug matching; advanced multilingual search is deferred.

`POST /api/v1/communities`

- Authenticated.
- Request: `{ "name": "string", "slug": "normalized-string", "description": "string|null" }`.
- Actor ID is derived from session. Database transaction creates the community, active creator membership, `community_admin` grant, and audit event.
- `201` returns `{ "id", "slug", "name", "membership_status": "active", "membership_role": "community_admin" }`.
- Caller cannot supply `created_by`, membership status, or role.

`GET /api/v1/communities/{communityId}`

- Public: only public summary fields. Members/admins may receive the additional fields allowed by policy.
- `404` for a missing or non-discoverable private community.

`POST /api/v1/communities/{communityId}/membership`

- Authenticated; open public community only in MVP.
- Empty body. The database operation creates the caller's member-level active membership.
- `201` on first join; `200` with current active membership on safe repeat. No request field can add a role.
- A user who previously left may rejoin through the same operation if the community remains open; the operation reactivates membership without restoring revoked role grants. A suspended member cannot self-reactivate.
- Suspended, private, or unavailable community yields `404` or `409` as policy requires.

### Tasks and participation

`POST /api/v1/communities/{communityId}/tasks`

- Authenticated active community administrator in MVP.
- Request: `{ "title", "description", "capacity": null|positive-integer, "starts_at": null|ISO-8601, "ends_at": null|ISO-8601 }`.
- Server supplies `created_by`, `status=draft`, and `visibility=community`.
- `201` returns the draft task. MVP does not accept public/invitation visibility or caller-supplied status/owner.

`GET /api/v1/communities/{communityId}/tasks?status=published&limit=&cursor=`

- Active member only for task details/list; guests may not enumerate member-only task content.
- MVP returns published community tasks only, with a bounded page and allowed task fields.

`POST /api/v1/tasks/{taskId}/publish`

- Authenticated creator or active community admin.
- Empty body. Database validates required task content and state, sets `published_at`, writes an audit event, and makes published task fields immutable.
- `200` returns the published task; draft validation errors return `422`; invalid transition returns `409`.

`POST /api/v1/tasks/{taskId}/reviewers`

- Authenticated active community administrator.
- Request: `{ "user_id": "uuid" }`; target must already be an active member of the task's community.
- Creates an active task-scoped reviewer assignment and audit event. It does not grant community-admin or platform-wide authority. `409` if the target already has an active assignment.

`DELETE /api/v1/tasks/{taskId}/reviewers/{userId}`

- Authenticated active community administrator.
- Revokes the active assignment and records an audit event. The target user cannot revoke or create their own assignment.

`POST /api/v1/tasks/{taskId}/participation`

- Authenticated active community member.
- Empty body. A single database transaction checks task status/dates/capacity and creates the caller's `joined` row.
- `201` on first join; `200` if already joined; `409` for closed/full task. Caller cannot nominate another user.
- A previously withdrawn participant cannot rejoin the same task in the MVP; return `409` rather than silently changing the retained participation history.

### Submission and evidence

`POST /api/v1/tasks/{taskId}/submissions`

- Authenticated participant with active task participation.
- Request: `{ "text_evidence": "string|null" }`; creates the next `draft` attempt. Text may be empty only if at least one attachment will be added.
- `201` returns `{ "id", "attempt_number", "status": "draft" }`.
- Only one active draft/submitted attempt is allowed per participant/task. A new attempt is allowed after `changes_requested`.

`POST /api/v1/submissions/{submissionId}/attachments`

- Authenticated owner of a draft submission.
- Request: `{ "media_type": "image/jpeg|image/png|image/webp", "byte_size": 1..10485760 }`.
- At most 3 attachment intents per submission. Server creates an attachment row and returns a short-lived upload capability plus expiry; upload bytes go directly to the private Storage bucket under a server-generated object key.
- Do not echo the permanent object key or signed capability to application logs.

`POST /api/v1/submissions/{submissionId}/submit`

- Authenticated owner of the draft.
- Empty body. Server verifies non-empty text or at least one uploaded, valid attachment; ownership, task/community state, file metadata, and attachment count; then atomically finalizes as `submitted`.
- `200` returns `{ "id", "status": "submitted", "submitted_at" }`. Repeated finalization never creates a second attempt or notification.

### Review, feedback, and activity

`GET /api/v1/tasks/{taskId}/review-queue?limit=&cursor=`

- Authenticated task creator or active reviewer assigned to this task.
- Returns submitted items only, restricted to fields/evidence needed for review. A reviewer cannot access a submission they authored.

`POST /api/v1/submissions/{submissionId}/reviews`

- Authenticated task creator or active assigned reviewer; reviewer must differ from submitter.
- Request: `{ "decision": "approved|rejected|changes_requested", "reason": "1..2000 characters" }`.
- Database transaction verifies current `submitted` state and authorization, inserts one immutable review, updates submission status, creates an in-app notification for the participant, and appends an audit event.
- `201` returns `{ "id", "decision", "reason", "created_at" }`; repeated/conflicting decision returns `409`, with no duplicate event.

`GET /api/v1/me/activity?limit=&cursor=`

- Authenticated; returns only the caller's approved submissions, task/community display fields allowed by policy, review feedback intended for the participant, and timestamps.
- Approved submissions are the MVP activity history; points and achievement summaries are deferred.

`GET /api/v1/me/notifications?unread_only=&limit=&cursor=`

- Authenticated; recipient only. Payload contains a safe resource reference and brief message, not evidence or report content.

`PATCH /api/v1/me/notifications/{notificationId}`

- Authenticated recipient only.
- Request: `{ "read": true }`. Only the read marker may be changed.

## 5. Intentionally absent from MVP

No endpoints for public tasks, invitation flows, organizations, community role self-management, points, achievements, moderation/report submission, comments/messages, public profiles, bulk exports, or research data. Add each only with a reviewed authorization and privacy design.

Participant submission endpoints implemented for Task 06:

- `POST /api/v1/tasks/{taskId}/submissions`
- `POST /api/v1/submissions/{submissionId}/attachments`
- `POST /api/v1/submissions/{submissionId}/attachments/{attachmentId}/ready`
- `POST /api/v1/submissions/{submissionId}/submit`
- `POST /api/v1/submissions/{submissionId}/download/{attachmentId}`

## 6. Validation and operational rules

- Validate slug normalization, required fields, maximum lengths, enum values, positive capacity, date ordering, and supported language content.
- Treat MIME type and client-reported byte size as untrusted; Storage limits and server-side object metadata must also be checked before submission finalization.
- Bound pagination limits and reject arbitrary sort/filter expressions.
- Rate-limit registration-sensitive and abuse-prone actions, community creation, joins, upload intent generation, submission finalization, and reviews. Exact thresholds are operational configuration to set from threat/capacity testing.
- Include a request ID in responses and logs. Do not log bodies, cookies, authorization headers, file names/content, report details, or signed upload/download capabilities.
