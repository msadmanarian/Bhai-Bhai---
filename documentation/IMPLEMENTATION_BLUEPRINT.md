# Implementation Blueprint

**Status:** Approved planning baseline for a future MVP implementation. No application code, environment, or deployment is created by this document.

## 1. Scope and implementation choices

Use Next.js App Router, TypeScript with `strict: true`, Tailwind CSS, Supabase Auth, PostgreSQL, Supabase Storage, Vercel, and GitHub. Keep the first deployment a modular monolith: one Next.js application, one Supabase project/database, and private object storage. Do not introduce separate services until measured product or operational needs justify them.

The MVP supports the complete community task path: register; create an open community; join it; publish a community-only task; join the task; submit text and image evidence; receive a human review and feedback notification; and view approved work in personal activity history.

The MVP excludes external public-task discovery, invite-only communities/tasks, organizations, comments or chat, external notification providers, point awards, achievements, automated evidence decisions, and research/analytics pipelines. The schema can accommodate selected future capabilities, but they are not required to ship the MVP.

### Reconciliation with the initial proposal

- The PRD's broad public, private, invitation, points, and achievement capabilities are product direction; they are not all MVP requirements. MVP tasks are community-only, and activity history comes from approved submissions.
- Earlier conceptual role names are normalized: membership is a status row, community administration is a scoped grant, and reviewer authority is a task assignment. No role comes from a profile field or Auth metadata.
- The architecture now has one mutation boundary (same-origin Route Handlers) and one authoritative state-transition layer (PostgreSQL operations), rather than allowing client writes and server writes to evolve as competing paths.
- Email/password is the MVP authentication choice; SMS and any assumption about external delivery availability are deferred.

## 2. Application boundaries

```mermaid
flowchart LR
    B[Browser: Server/Client Components] -->|HTTPS, same-origin API| W[Next.js App Router on Vercel]
    B -->|Supabase Auth session| AU[Supabase Auth]
    B -->|User-authorized evidence upload only| ST[Private Supabase Storage]
    W -->|User-scoped JWT, publishable key| DB[(PostgreSQL + RLS)]
    W -->|User-scoped JWT| ST
    DB -->|Transactional domain functions| DB
```

### Browser and UI

- Server Components render pages and fetch user-specific data with a request-scoped Supabase client carrying the user's session.
- Client Components handle interactive forms, Auth SDK flows, upload progress, and UI state. They contain no privileged key or authorization logic.
- Business mutations use same-origin Next.js Route Handlers under `/api/v1`. Do not create both Server Action and REST mutation paths for the same operation.
- The only direct browser-to-Storage operation is an authorized upload to a private bucket using the signed upload capability returned by the server. Do not allow direct client writes to domain tables.

### Next.js server

- Route Handlers authenticate each request from the Supabase SSR cookie session and obtain the user identity from a verified Supabase Auth response.
- Create a Supabase client bound to the request's user JWT and the public/publishable project key. This preserves RLS for database and Storage operations.
- Validate route parameters, request bodies, content type, and size before calling a domain operation. Treat TypeScript types and browser validation as ergonomics, not enforcement.
- Call narrowly scoped PostgreSQL functions for atomic state changes: community creation/join, task publication/join, submission finalization, and review recording.
- Return only fields needed for the current actor and view. Do not use service-role credentials in page rendering, Route Handlers, or ordinary request flows.

### PostgreSQL and domain functions

- PostgreSQL is the source of truth for membership, roles, task state, participation, submission state, review outcome, notifications, and activity history.
- Enable RLS for every application table reachable through Supabase APIs. RLS is defense in depth even when an API route already authenticates and authorizes a request.
- Use database constraints and transactions for uniqueness, capacity checks, role changes, state transitions, and review/notification writes that must succeed together.
- Use `SECURITY INVOKER` for functions by default. Where a bootstrap operation cannot be expressed safely under RLS (notably creating a community and its first administrator grant), use a narrowly scoped `SECURITY DEFINER` function only with a fixed empty `search_path`, fully qualified object names, `auth.uid()` as the actor, strict input validation, minimal function ownership, and execute privileges revoked from `PUBLIC`. Its checks must not trust a caller-supplied user ID or role.
- Keep table and function changes in reviewed SQL migrations. Never edit production schema out of band.

## 3. Authentication and authorization

- Use Supabase Auth email/password as the initial sign-in method. Require verified email for production access; production readiness depends on configuring and validating the email delivery path. Phone/SMS sign-in is not part of the MVP.
- Use the Supabase SSR cookie integration. Cookies must be `HttpOnly`, `Secure` in production, and `SameSite=Lax` or stricter. Refresh sessions using the supported SSR flow; do not treat middleware as authorization.
- Route Handlers call `auth.getUser()` (or the equivalent verified-user operation), not an unverified client-supplied ID or a stale decoded session claim alone.
- Authorization combines authenticated identity, active community membership, scoped role or task assignment, and current resource state.
- Community creator is assigned an active `community_admin` grant only by the trusted community-creation operation. Membership and role writes are not directly available to the browser.
- Community administrators can manage members and assign/revoke reviewer grants. A community administrator cannot grant a platform role. Prevent removal or demotion of the last active community administrator.
- Only active community members can read community tasks or join them. Only the participant can create their submission; only the task creator or an explicitly assigned, active reviewer can review it. A reviewer can never review their own submission.
- The API returns `404` for resources the requester is not allowed to discover where revealing existence would leak private information.
- Platform operations, if introduced later, use a separate control path and audited access; there is no platform-admin role exposed in the MVP community role tables.

## 4. Evidence upload and storage

- Use one private bucket, `submission-evidence`, with object keys generated by the server: `{user_id}/{submission_id}/{attachment_uuid}`. Never use a user-provided filename as an object key.
- MVP evidence is text and raster images (JPEG, PNG, or WebP); reject SVG, HTML, executable content, video, and document formats. Initial limits: at most 3 images per submission and 10 MiB per image. These limits are configurable only through reviewed server/database configuration, not client input.
- The server creates a draft submission and attachment metadata before issuing a short-lived, single-purpose upload capability. The client uploads bytes directly to Storage and then calls the submit endpoint.
- Storage policies check authenticated ownership and the matching draft attachment row for create/update. Reads require the participant or a task-authorized reviewer and a submitted, non-deleted attachment. Bucket privacy alone is not authorization.
- Finalization verifies every attachment belongs to the submission, is present, has an allowed type/size, and the participant may still submit. Mark it ready and transition the submission atomically; incomplete uploads cannot be reviewed.
- Return evidence only through authorization-checked short-lived signed download URLs. Do not log URLs, tokens, original filenames, or content.
- Keep originals private; do not expose participant evidence publicly in the MVP. Provide a clear warning that photos can contain sensitive metadata. Before production, choose and test an EXIF/metadata handling approach; do not claim metadata is removed until that processing exists.
- Configure Storage upload limits consistently with application limits. Decide malware scanning before production; if scanning is required, keep new files unavailable to reviewers until the scan result is accepted.

## 5. API, validation, and error handling

The JSON contract and route list are specified in [API Contract](API_CONTRACT.md). All mutation endpoints:

1. Verify session and same-origin/CSRF protections.
2. Parse and validate input at runtime; reject unknown or malformed fields where practical.
3. Derive actor identity from the verified session.
4. Call the single authorized database operation; do not split a state transition across unrelated writes.
5. Map expected domain errors to stable HTTP status/error codes and log only a correlation ID.

Use PostgreSQL constraints as the final integrity boundary. Use `400` for malformed JSON, `401` for no valid session, `403` for authenticated but disallowed operations, `404` for inaccessible resources, `409` for invalid current state/conflicts, `413` for oversized uploads, `415` for unsupported media types, `422` for field validation, and `429` for rate limits. Return a generic `500` response with a request ID for unexpected failures. Never return SQL text, stack traces, tokens, or storage internals.

Safe retries rely on unique keys and state transitions: a community join is unique per user/community; task participation is unique per user/task; each submission attempt has a unique attempt number; and at most one review is recorded per submission. A duplicate request must not issue a second review or side effect. The client should refresh the resource after an ambiguous network failure.

## 6. Logging, audit, and notifications

- Application logs contain request ID, route template, status, duration, and a non-sensitive error code. Exclude request bodies, auth headers/cookies, email addresses, evidence, signed URLs, and free-text report/review content.
- `audit_logs` record security-relevant events such as community creation, membership and role changes, task publication, submission finalization, review decisions, reports, and administrative access. Store actor, resource, time, outcome, request ID, and minimal structured metadata; do not copy evidence or unnecessary personal data.
- Audit rows are append-only for application roles. Database ownership and retention configuration must also prevent ordinary users from rewriting history.
- Review completion and in-app notification creation occur in the same database transaction. Email, push, and general-purpose queues are outside the MVP.
- Keep private user content out of analytics and error-reporting payloads.

## 7. Proposed source layout (not created)

```text
app/
  (auth)/                 # registration, sign-in, recovery
  (workspace)/            # community, task, submission, activity pages
  api/v1/                  # Route Handlers; one mutation interface
components/                # shared accessible UI
features/
  communities/
  tasks/
  submissions/
  reviews/
lib/
  auth/                    # request identity/session helpers
  supabase/                # browser auth and request-scoped server clients
  validation/              # runtime input schemas
  errors/                  # stable API error mapping
supabase/
  migrations/
  tests/                   # SQL/RLS and storage policy tests
```

Keep domain operations close to their feature while centralizing session, authorization helpers, validation, and error mapping. Do not create a generic service layer that merely forwards requests.

## 8. Build sequence and release gates

1. Establish strict TypeScript, App Router conventions, and request-scoped Supabase clients.
2. Add migrations and test helpers; implement community creation and role bootstrap before UI permission workflows.
3. Implement membership, task publication, participation, submission, review, and notification transitions as database-backed operations.
4. Add private upload authorization and verify storage policies independently of UI behavior.
5. Build bilingual accessible UI against the API contract.
6. Run the security test matrix in [Security and launch tests](SECURITY.md#9-security-tests-required-before-launch), end-to-end workflow tests, migration checks, and backup/restore exercises before any production deployment.

No feature is launch-ready until unauthorized access is tested as well as the happy path. This blueprint describes intended implementation; it does not claim any step has run.

## 9. Risks and decisions still open

- **Privileged database functions:** A `SECURITY DEFINER` function can bypass ordinary RLS. Keep the exception set small, use a non-login least-privilege owner, fix `search_path`, grant execution narrowly, and test direct calls and caller-controlled identifiers.
- **Evidence handling:** Confirm EXIF stripping and malware-scanning decisions, actual upload/storage limits, download headers/cache behavior, and retention before production. The stated 3-file/10 MiB limits are MVP defaults, not measured capacity guarantees.
- **Account lifecycle:** Define data retention, anonymization, deletion exceptions, and the sequence for removing Auth identities without destroying required review/audit history.
- **Identity delivery:** Select/configure email delivery and test verification/recovery in Bangla and English before requiring verified accounts in production. No provider availability is assumed.
- **Operations and hosting:** Confirm regional fit, data-processing terms, cost, environment separation, backup/restore, RPO/RTO, alert ownership, and incident support before launch.
- **Abuse controls:** Set tested rate limits and community creation/review controls; operational thresholds are not specified by this blueprint.
- **Product safety:** Decide age policy, moderation staffing, appeals, and user support before onboarding a broad audience.
- **Search and accessibility:** Validate Bangla/English discovery and critical flows with intended users; do not select advanced search or automated processing without representative evaluation.
