# Development Roadmap

This roadmap is a proposed sequence, not a schedule or claim that work is complete. Dates, staffing, and release targets are intentionally not estimated before research and architecture decisions.

## Phase 0 — Foundation and validation

**Outcome:** Product scope, ownership, user needs, and technical risks are clear enough to begin implementation.

- Review this PRD with intended participants, creators, reviewers, and community/organization administrators.
- Research Bangladesh-specific language, connectivity, accessibility, safety, and operational needs.
- Resolve minimum age, authentication, task visibility, evidence, review/appeal, and retention decisions.
- Confirm proprietary ownership, contribution terms, brand/trademark review, and research/data separation.
- Validate Supabase/Vercel regional, cost, privacy, and operational fit.
- Define launch geography, support/moderation ownership, success measures, and non-goals.

**Exit checks:** Approved product brief; privacy/data map; initial threat model; prioritized MVP; unresolved decisions assigned to owners.

## Phase 1 — Design and technical proof of concept

**Outcome:** Core UX and access-control approach are demonstrated without production data.

- Prototype bilingual onboarding, public task discovery, task creation, joining, evidence upload, and review.
- Test mobile and low-bandwidth behavior with representative devices/networks.
- Create development Supabase project and schema/RLS proof of concept using synthetic data.
- Verify community-scoped role grants, self-review denial, private storage access, and revocation behavior.
- Establish repository conventions, migrations, CI, secret management, and preview/prod isolation.
- Create accessibility test plan and initial design system.

**Exit checks:** Access-control tests pass for each role; uploads remain private; state transitions and idempotent awards are demonstrated; prototype usability issues are triaged.

## Phase 2 — MVP implementation

**Outcome:** A limited pilot can create and complete simple tasks safely.

- Authentication and minimal profiles.
- Community creation, open membership, and scoped community-admin/reviewer grants.
- Community-only task draft, publish, participation, and close workflow.
- Private text/image evidence upload and submission status tracking.
- Creator/assigned-reviewer decisions, reasoned feedback, audit events, and in-app notifications.
- Approved-submission activity history.
- Bangla and English core flows; responsive and accessible UI.

Public discovery, invitations, organizations, appeals, points/achievements, external notifications, reporting/moderation queues, and automated evidence assistance are not MVP exit requirements; prioritize them only after pilot evidence and operational readiness.

**Exit checks:** End-to-end acceptance scenarios pass; RLS/storage authorization tests and backup restore are verified; privacy, security, and moderation readiness reviewed.

## Phase 3 — Controlled pilot

**Outcome:** Product assumptions are evaluated with a bounded set of communities and participants.

- Onboard a small, diverse set of consenting pilot communities.
- Train creators/reviewers and document support/escalation.
- Monitor task creation, completion, review time, appeals, accessibility barriers, and safety reports.
- Conduct usability interviews in Bangla and English.
- Reconcile points ledger and audit events; test account/evidence deletion requests.
- Pause or disable features if safety, privacy, or fairness indicators exceed agreed thresholds.

**Exit checks:** Pilot review demonstrates operational capacity, acceptable safety/privacy posture, and prioritized evidence-based changes; no expansion based solely on engagement volume.

## Phase 4 — Reliability and measured expansion

**Outcome:** The service can support more communities with predictable operations.

- Improve query performance, observability, rate limits, support tooling, and recovery procedures.
- Review costs and service limits against actual usage.
- Expand moderation and reviewer capacity, training, and appeal handling.
- Improve search/localization based on measured Bangla-English needs.
- Add carefully chosen analytics with documented retention and access.
- Reassess hosting, regional requirements, and organizational administration needs.

**Exit checks:** Operational targets and incident response are exercised; role/access review is current; expansion has an owner and capacity plan.

## Phase 5 — Research and optional advanced capabilities

**Outcome:** Research questions are answered responsibly before considering automated assistance.

- Run approved studies described in the research plan using suitable consented or synthetic data.
- Evaluate duplicate-detection or language-processing assistance against clear baselines and subgroup measures.
- Keep any assistance advisory, reviewable, and disableable; require human decision for consequential outcomes.
- Publish methods, limitations, and results only when supported and authorized.

**Exit checks:** Research governance, data rights, performance and harm evaluation, user communication, and ongoing monitoring are approved before product integration.

## Cross-phase release gates

- Privacy and security review proportionate to changed data flows.
- Access-control, state-transition, and idempotency tests.
- Accessibility and bilingual review of changed user-facing flows.
- Backup/restore, monitoring, support, and incident readiness for production changes.
- Updated documentation for changed requirements, schema, operational responsibilities, and unresolved decisions.

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Role or storage policy mistakes expose private evidence | Prove RLS and storage policies early with adversarial tests; default deny and audit. |
| Review workload grows faster than community capacity | Pilot review expectations and service levels; provide assignments, queues, escalation, and pause controls. |
| Points incentivize low-quality or inequitable participation | Keep rules transparent and configurable; evaluate adverse effects; avoid default global ranking. |
| Bangla/mixed-language discovery performs poorly | Test with representative queries and bilingual users before selecting search or ML approaches. |
| Connectivity causes failed uploads or duplicate actions | Retry-safe flows, progress, bounded files, idempotency, and low-bandwidth usability tests. |
| Sensitive data or minors create heightened safety obligations | Decide age policy and legal/operational controls before accepting those users or evidence types. |
| Managed-service region/cost/terms do not meet needs | Validate before production; retain migration options through standard PostgreSQL and documented storage boundaries. |
| Moderation or incident response lacks staffing | Set explicit operating ownership and escalation before public launch; limit rollout until support exists. |
