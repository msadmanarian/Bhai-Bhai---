# System Architecture

**Status:** Proposed initial architecture; validate through a technical proof of concept before implementation.

## 1. Decision summary

Use the proposed stack for the initial product:

| Concern | Proposed choice | Reason and boundary |
| --- | --- | --- |
| Web application | Next.js + TypeScript | Supports responsive web UX and server-side routes/actions where server trust is needed. Use TypeScript for shared domain types, but do not treat types as authorization. |
| Styling | Tailwind CSS | Enables a consistent responsive design system and rapid accessible UI iteration. Add semantic components and accessibility tests; utility classes alone do not ensure accessibility. |
| Backend platform | Supabase | Provides managed PostgreSQL, authentication, and object storage suited to an initial small team. Keep domain policies and migrations versioned in the repository. |
| Database | PostgreSQL | Relational constraints and transactions fit scoped memberships, task participation, review events, and an auditable points ledger. |
| Authentication | Supabase Auth | Integrates with PostgreSQL identity and session flows. Authentication establishes identity, not permission; authorization must be enforced by RLS and server-side policy checks. |
| File storage | Supabase Storage | Keeps evidence objects in a managed store integrated with Supabase. Use private buckets, short-lived access where appropriate, and database-linked authorization. |
| Deployment | Vercel | A practical deployment target for Next.js. Production secrets, environment separation, build controls, and data-region compatibility must be reviewed before launch. |
| Version control | GitHub | Source history, review, issue tracking, and CI. Protect production branches and do not commit secrets or private research data. |

No strong technical reason currently requires replacing these technologies. Re-evaluate if regional hosting, data residency, cost, service limits, or operational requirements cannot be met.

## 2. Logical components

```mermaid
flowchart LR
    U[Mobile / desktop browser] -->|HTTPS| N[Next.js application on Vercel]
    N -->|Auth/session, user-scoped queries| S[Supabase]
    N -->|Trusted server-only operations| A[Next.js server routes/actions]
    A --> P[(PostgreSQL)]
    S --> P
    S -->|Private object access| O[Supabase Storage]
    N -->|Localized UI| U
    A -->|Non-sensitive event dispatch| Q[Notification provider / queue]
    Q --> U
```

The diagram is logical, not a claim that any component currently exists. The notification provider/queue is a future integration and may be deferred. Browser-to-Supabase access is acceptable only for explicitly supported operations protected by RLS and storage policies. Use server routes for operations needing trusted orchestration, external integrations, rate limiting, or transactions spanning resources.

## 3. Responsibilities and boundaries

### Next.js application

- Render accessible, responsive, localized pages and forms.
- Validate inputs for usability, then rely on server/database validation for enforcement.
- Keep public pages separate from authenticated views.
- Avoid embedding service-role keys or other privileged credentials in browser bundles.
- Prevent cache leakage: private or user-specific responses must not be shared across sessions.

### Domain/API layer

- Define task lifecycle, participation eligibility, submission transitions, review authority, and point-award rules.
- Enforce server-side authorization on privileged mutations, even when a request originates from the UI.
- Use transactions or database functions for race-sensitive operations such as joining at capacity and awarding points.
- Emit auditable domain events without placing evidence or secrets in logs.
- Keep consequential decisions attributable to a human actor.

### Supabase Auth

- Authenticate users and manage sessions/recovery.
- Link the authenticated principal to an internal profile.
- Do not encode community roles as trusted client-editable user metadata.
- Review chosen identity providers and recovery paths for availability and usability in Bangladesh.

### PostgreSQL

- Own durable product state, relational integrity, membership scoping, and audit/event records.
- Enforce constraints and RLS for all client-accessible tables.
- Version schema and RLS policies as reviewed migrations.
- Use a least-privilege database role for server operations; reserve service-role access for narrowly scoped trusted processes.

### Supabase Storage

- Store evidence in private buckets, with non-guessable object keys that do not reveal personal information.
- Require authorization on object reads, writes, updates, and deletes; a private bucket alone is insufficient.
- Restrict MIME type, size, and upload paths; consider quarantine/scanning before reviewer access.
- Use expiring signed URLs only after authorization and avoid logging URLs or tokens.
- Define evidence retention and deletion behavior, including orphan cleanup.

### Vercel and GitHub

- Separate development, preview, and production configuration and credentials.
- Restrict production deployments and review dependency/security alerts.
- Ensure preview deployments cannot access production user data by default.
- Keep migrations, deployment instructions, and operational runbooks reviewed and versioned.

## 4. Authorization model

Use layered authorization:

1. **Identity:** Authenticated user ID from a verified session.
2. **Resource relationship:** Ownership, task participation, invitation, or membership.
3. **Scoped grant:** A role or explicit reviewer assignment in the relevant community/task.
4. **Operation policy:** The specific action is allowed for the current resource state.
5. **Data projection:** Return only fields needed for that action or view.

Enforce read and write rules in PostgreSQL RLS for client-accessible tables. Server routes must apply equivalent checks and must not assume a hidden UI control is protection. Platform administrator access should be separate from ordinary community roles and logged. Never accept a user ID, role, organization ID, or review assignment from the client as proof of authority.

## 5. Key domain flows

### Publish task

Validate required rules and visibility; verify creator authority; snapshot scoring and review configuration; transition draft to published atomically; record a change event; then notify eligible audiences without leaking private details.

### Submit evidence

Create or update a participant's submission under task state rules. Upload evidence to a private, scoped object path. Associate the object only after authorization checks. Incomplete uploads must not appear as valid evidence. Support retries without creating duplicate logical submissions.

### Review and award

Confirm reviewer assignment and prevent self-review; validate that submission is reviewable; record an immutable decision event and reason; update the current submission state; and, for approval, create one unique ledger award in a transaction or idempotent database operation. Send notification only after the durable decision commits.

## 6. Data and integration flow

- Browser requests use HTTPS and authenticated sessions.
- User-scoped reads/writes use RLS-protected access; privileged mutations go through trusted server-side code or carefully scoped database functions.
- Evidence uploads use private storage authorization and database references; public URLs are not the default.
- Notifications contain minimal data and link to an authenticated view.
- Analytics should use aggregated or minimized events and must not ingest evidence contents or authentication secrets.

## 7. Reliability, operations, and observability

- Define production RPO/RTO, backup retention, restore tests, and incident ownership before launch.
- Monitor application errors, database/storage availability, queue failures, upload errors, and authorization denials in aggregate.
- Keep logs structured and redact tokens, credentials, evidence, and unnecessary personal data.
- Add idempotency and uniqueness constraints for joins, submissions, review decisions where appropriate, and point awards.
- Use migrations with backward-compatible rollout where possible; test RLS and schema changes against representative roles.
- Define rate limits for authentication, uploads, invitation sending, reports, and other abuse-prone endpoints.

## 8. Architecture risks and decision gates

- Confirm Supabase and Vercel regional availability, latency, data processing terms, and costs for the intended launch.
- Confirm that Supabase RLS and Storage policies can express the required task/community access model and can be tested reliably.
- Decide whether complex state transitions should live in application services, PostgreSQL functions, or a combination. Keep one authoritative enforcement path per operation.
- Select notification providers and define consent, delivery, retry, and data-processing requirements.
- Determine malware/content scanning needs and where scanning can run without exposing evidence.
- Validate Bangla search, sorting, indexing, and text normalization needs against representative content.
- Establish availability, performance, recovery, and support targets before committing to production configuration.

## 9. Implementation baseline

The MVP resolves the proposed boundaries as follows:

- Use Next.js App Router, `strict: true` TypeScript, Tailwind CSS, Supabase Auth, PostgreSQL, Supabase Storage, Vercel, and GitHub. Do not add microservices.
- Use Server Components for server-rendered, user-scoped reads; Client Components for interactive UI and Auth; same-origin Route Handlers under `/api/v1` for business mutations. Do not provide parallel Server Action mutation paths.
- Route Handlers use a request-scoped Supabase client with the verified user's JWT and publishable key. No service-role credential in ordinary web request paths.
- All application tables exposed to Supabase APIs use deny-by-default RLS. PostgreSQL functions/constraints enforce atomic business transitions; `SECURITY INVOKER` is default and narrowly hardened `SECURITY DEFINER` is reserved for documented RLS bootstrap needs.
- Community membership and community-role grants are separate; role assignment is trusted server/database behavior, never profile or client metadata.
- MVP tasks are community-only; evidence is private; review is human; approved submissions form the initial activity history. Points, achievements, public task discovery, invitations, and automated verification are deferred.

See [Implementation Blueprint](IMPLEMENTATION_BLUEPRINT.md), [Database Schema Reference](DATABASE_SCHEMA_REFERENCE.md), [API Contract](API_CONTRACT.md), and [Architecture Decision Records](ARCHITECTURE_DECISIONS.md) for normative implementation detail. Regional hosting, cost, terms, and email delivery remain deployment gates, not assumed service guarantees.
