# Architecture Decision Records

**Status:** Planning decisions for the MVP. These records guide future implementation; they do not claim that the stack or services have been configured.

## ADR-001 — Next.js App Router, strict TypeScript, and Tailwind

**Status:** Accepted for MVP.

**Decision:** Use Next.js App Router with TypeScript `strict: true` and Tailwind CSS. Organize by product feature; use Server Components for server-rendered, user-scoped views and Client Components only for interaction.

**Rationale:** Retains the proposed stack, supports mobile-first web delivery, and keeps UI and request handlers in one deployable application without requiring microservices.

**Consequences:** Runtime validation and authorization remain required; TypeScript does not validate untrusted input or grant access. Accessibility must be designed and tested independently of Tailwind.

## ADR-002 — Modular monolith and same-origin API

**Status:** Accepted for MVP.

**Decision:** Deploy one Next.js application and use App Router Route Handlers under `/api/v1` for business mutations. Do not create a second backend or duplicate mutations in Server Actions. PostgreSQL remains the durable source of truth.

**Rationale:** Gives the browser a stable API boundary, keeps authentication/validation/error mapping consistent, and avoids unnecessary service decomposition.

**Consequences:** Route Handlers must remain thin and call domain-specific database operations. If a future mobile/native client needs access, the versioned contract can be reused.

## ADR-003 — User-bound Supabase clients with RLS

**Status:** Accepted for MVP.

**Decision:** Server Components and Route Handlers use a request-scoped Supabase client carrying the authenticated user's JWT and the publishable key. PostgreSQL RLS applies to all client-accessible tables. No service-role credential is used in ordinary application request paths.

**Rationale:** Keeps database operations bound to the user's identity and provides defense in depth if an API route has a mistake.

**Consequences:** RLS policies and their tests are core application code. Cross-row transactional operations need carefully designed database functions. Any exceptional privileged function is narrowly scoped, hardened, and reviewed.

## ADR-004 — Community-scoped authorization; no client role assignment

**Status:** Accepted for MVP.

**Decision:** Keep membership state in `community_members` and community role grants in `community_member_roles`. A creator receives the first admin role only through the atomic community-creation operation. The MVP supports community administrators and task-scoped reviewers; Auth user metadata and profiles never confer authority.

**Rationale:** Users may hold different roles in different communities. A global role field would enable cross-community privilege leakage.

**Consequences:** Role grant/revoke paths need last-admin protection, audit records, membership validation, and cross-community negative tests. Platform administrator access is not part of the community role model.

## ADR-005 — PostgreSQL owns state transitions

**Status:** Accepted for MVP.

**Decision:** Use database constraints and narrowly scoped functions for community creation/join, task publication/join, submission finalization, and review recording where multiple writes must be atomic. `SECURITY INVOKER` is the default. A `SECURITY DEFINER` function is allowed only for a documented RLS bootstrap need, with fixed search path, fully qualified names, actor from `auth.uid()`, minimal grants, strict checks, and adversarial tests.

**Rationale:** Avoids race conditions and prevents the application from becoming the only integrity boundary for role grants, capacity, and review state.

**Consequences:** SQL migrations, function ownership, RLS interaction, and migration tests are release-critical. Do not allow arbitrary function execution by `PUBLIC`.

## ADR-006 — Private, user-authorized evidence uploads

**Status:** Accepted for MVP.

**Decision:** Store evidence in a private Supabase Storage bucket. The server creates attachment metadata and a short-lived, narrow upload capability; the browser transfers file bytes directly to Storage. Reads require participant/reviewer authorization and return short-lived signed downloads only after an access check.

**Rationale:** Avoids routing large binary payloads through the Next.js application while preserving explicit object-level authorization.

**Consequences:** Storage policies must check both identity and the matching submission/attachment state. Object keys are server-generated. Metadata stripping and malware scanning must be resolved and tested before production.

## ADR-007 — MVP remains community-only and human-reviewed

**Status:** Accepted for MVP.

**Decision:** MVP tasks are visible to active members of an open community, and task creators or explicitly assigned reviewers make human decisions. Evidence is private. The MVP delivers review feedback and approved-submission activity history. No public task discovery, invitation-only task flow, automated evidence decision, points, achievements, or public leaderboard ships in the first version.

**Rationale:** Delivers the required end-to-end workflow while limiting authorization, moderation, privacy, and fairness complexity.

**Consequences:** Earlier PRD capabilities remain future requirements, not implicit launch commitments. Activity history is derived from approved submissions until points/achievements are approved.

## ADR-008 — Vercel deployment and GitHub controls

**Status:** Accepted as deployment direction; not configured.

**Decision:** Use Vercel for the Next.js deployment target and GitHub for source control and review. Keep development/preview/production credentials and data separate; previews must not access production data. Require protected production branches, reviewed migrations, and secret scanning before a production launch.

**Rationale:** Retains the proposed stack and avoids introducing deployment infrastructure prematurely.

**Consequences:** Region availability, data-processing terms, production support, preview isolation, email delivery, backup/recovery, and service costs remain deployment gates; no availability or legal suitability is assumed.

## ADR-009 — Email/password authentication initially

**Status:** Accepted baseline; production email delivery is a launch gate.

**Decision:** Start with Supabase Auth email/password. Require email verification for production use. Defer phone/SMS sign-in until user research, provider terms, delivery, abuse controls, and cost are reviewed.

**Rationale:** Avoids assuming an SMS provider or Bangladesh-specific delivery availability.

**Consequences:** Recovery and verification flows need Bangla/English usability testing. Production cannot launch until the email delivery configuration is selected and tested.

## ADR-010 — Safe logging and audit records

**Status:** Accepted for MVP.

**Decision:** Application logs contain operational metadata and request IDs only. Database audit rows capture security-sensitive actor/resource/action/outcome with minimized metadata and are append-only to application roles. Evidence, credentials, session values, and private free text are excluded.

**Rationale:** Supports incident investigation without creating a second store of sensitive user content.

**Consequences:** Define access, retention, deletion exceptions, and production log redaction before launch. Audit logs do not replace monitoring or backups.
