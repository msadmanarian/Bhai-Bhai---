# Security, Privacy, and Ownership

**Status:** Initial principles and threat considerations; not a completed security assessment or legal opinion.

## 1. Security objectives

- Protect user accounts, personal information, private community membership, submissions, and evidence from unauthorized access.
- Preserve integrity and traceability of participation, reviews, moderation actions, and point awards.
- Keep the service available and recoverable while limiting abuse and operational mistakes.
- Give users understandable control over visibility, consent, notifications, and account/data requests.
- Limit data collection to what is required for product operation and user safety.

## 2. Threat considerations

| Threat | Potential impact | Initial controls |
| --- | --- | --- |
| Broken access control / IDOR | Private tasks, profiles, or evidence exposed across users or communities | Deny-by-default RLS, server-side object checks, scoped role grants, storage policies, authorization tests for allowed and denied cases. |
| Privilege escalation | Participant grants self a reviewer/admin role or accesses unrelated communities | Keep role writes server-controlled; validate grantor authority and scope; do not trust client metadata; audit role changes. |
| Evidence leakage | Sensitive images or links shared through public URLs, logs, or notifications | Private buckets, short-lived authorized URLs, minimal notifications/logs, upload lifecycle and retention controls. |
| Account takeover | User data, submissions, or administrative powers compromised | Secure auth/recovery configuration, rate limits, session controls, MFA for privileged roles where feasible, alerting and recovery procedures. |
| Malicious uploads | Malware, inappropriate content, storage abuse, or parser vulnerabilities | Type/size limits, generated object keys, safe preview handling, optional quarantine/scanning, quotas, report/moderation path. |
| Duplicate/fraudulent submissions | Unfair awards or loss of community trust | Idempotent workflows, human review, clear evidence standards, anomaly flags as advisory, appeals and auditability. |
| Insider misuse | Staff or administrators browse private evidence or export data unnecessarily | Least privilege, just-in-time access where possible, purpose limitation, audit trails, approval/monitoring for exceptional access. |
| Spam and automated abuse | Invitation, report, upload, or account abuse; cost/availability degradation | Rate limits, quotas, abuse monitoring, verification measures proportionate to risk, moderation escalation. |
| Cross-site scripting / injection | Session compromise, content theft, or unauthorized actions | Output encoding, safe URL handling, content security policy, input validation, dependency review, CSRF protections where relevant. |
| Denial of service / cost abuse | Availability loss or unexpected service costs | Rate and size limits, query bounds, resource monitoring, capacity and incident plans. |
| Data loss or corruption | Loss of user history or incorrect awards | Backups, tested restores, migration review, transactions, append-only event history, reconciliation procedures. |
| Language/identity abuse | Harmful or discriminatory content, misclassification, uneven moderation | Clear reporting rules, human moderation, bilingual review capacity, measured error analysis, appeal path. |

These are design risks, not claims that controls are already implemented.

## 3. Access control and secrets

- Use authenticated identity only as a principal; check resource relationship, scoped role, and allowed state for each operation.
- Enable RLS on client-exposed tables and explicitly authorize storage operations.
- Keep Supabase service-role keys, database credentials, signing keys, and provider tokens server-side in a managed secret store. Never commit them or expose them in client bundles, logs, screenshots, or research exports.
- Separate production, preview, and development credentials and data. Preview builds must not inherit production access by default.
- Apply least privilege to developers, automated jobs, platform staff, and organization administrators.
- Require additional safeguards for privileged roles, including MFA where supported and risk-appropriate.
- Audit role grants/revocations, exceptional data access, moderation actions, and security-sensitive configuration changes.

## 4. Evidence and personal data

- Evidence is private by default. Explain who can view it before submission.
- Request optional location, identity documents, or public display only when a specific task requires it; explain purpose and retention at collection time.
- Avoid collecting precise location or contact lists as a background feature.
- Strip or control sensitive file metadata where feasible, and avoid exposing original object names.
- Define file limits, accepted types, retention periods, deletion handling, and access logging.
- Do not use private evidence for automated model training or research without a defined lawful/ethical basis and separate, informed consent.
- Provide accessible processes for export, correction, consent withdrawal, and account deletion, subject to clearly documented retention exceptions.

## 5. Review, points, and abuse prevention

- Preserve the task's published criteria and scoring version used for a decision.
- Ensure points are awarded idempotently and can be reconciled to a human decision.
- Use compensating ledger entries for reversals; do not silently rewrite history.
- Automated duplicate/suspicion signals must be advisory and explainable enough for an authorized human to assess; never silently reject or sanction.
- Provide an appeal route and protect reporters from retaliation by limiting reporter identity access.
- Avoid universal trust scores and public rankings that could stigmatize users or encode biased judgments.

## 6. Privacy, consent, and legal readiness

- Map personal data, purpose, recipients, storage location, retention, and deletion behavior before launch.
- Use clear, purpose-specific consent for optional public sharing, location, research participation, and non-essential notifications.
- Determine applicable Bangladesh and other relevant privacy, child-safety, consumer, and data-transfer obligations with qualified counsel. This document is not legal advice.
- Establish a process for data access/deletion requests, safety incidents, law-enforcement requests, and breach response before production.
- Ensure user-facing policies are available in Bangla and English and understandable to the intended audience.

## 7. Copyright and trademark

- Bhai Bhai is intended to be proprietary. This repository's documentation does not grant an MIT, Apache, GPL, or other open-source license.
- Before distributing code or accepting external contributions, choose and state the applicable proprietary terms and contributor agreement/CLA approach as appropriate.
- Verify rights to names, logos, icons, photos, fonts, sample tasks, and other third-party materials before use.
- Conduct a trademark/name clearance review in relevant markets before public branding or commercial use; the name in this document is a project name, not a claim of registration.
- Maintain provenance and license records for dependencies and content.
- Keep research datasets, annotations, consent forms, and publications separable from proprietary application code. Define ownership, access, publication, and licensing for each research artifact independently.

## 8. Security operations checklist before launch

- Threat model and data-flow review for account, submission, review, moderation, and deletion flows.
- RLS and Storage policy tests covering each role, cross-community access, unauthenticated access, and revoked permissions.
- Dependency and secret scanning; secure deployment and branch protections.
- Upload validation/scanning decision and abuse response plan.
- Rate limiting and monitoring for authentication, uploads, invitations, and reports.
- Backup configuration and restore exercise; incident and breach response ownership.
- Production access review, MFA for privileged accounts, and audit retention.
- Privacy notice, consent flows, retention schedule, deletion/export process, and legal review.
- Accessibility and bilingual review of security-critical prompts, errors, and account recovery steps.

## 9. Security tests required before launch

These are required test cases, not completed test results. Test policies with authenticated and unauthenticated roles against a disposable test project and synthetic data.

| Area | Required negative and positive cases |
| --- | --- |
| Authentication boundary | Reject missing, expired, malformed, and forged sessions; verify actor identity comes from the validated Supabase session and cannot be overridden by request fields. Confirm recovery/callback redirects are same-origin. |
| Community isolation | User in Community A cannot read or mutate Community B membership, tasks, submissions, reviews, or notifications by changing IDs; public users see only public summary fields. Verify access is revoked promptly when membership is suspended/left. |
| Privilege escalation | A participant cannot insert/update role grants, change Auth user metadata to become an admin/reviewer, assign another user, or make themselves an admin. Community creation grants only the authenticated creator. Last active admin cannot be removed or demoted. |
| Task/reviewer scope | Non-members cannot read community task details or join. A reviewer can access only assigned task submissions; revoked assignments stop access. Creator/reviewer cannot review their own submission. Unauthorized users cannot publish/close tasks or assign reviewers. |
| Submission integrity | User cannot submit for another participant, alter task/user/status fields, attach an object to another submission, skip state transitions, or create more than one pending attempt. Concurrent joins respect task capacity. Duplicate review requests produce at most one decision and notification. |
| RLS and SQL functions | Direct PostgREST access is denied where only a Route Handler/RPC is allowed. Test policies with `anon` and authenticated users. Probe function execute grants, `search_path`, caller-supplied actor/role IDs, SQL injection inputs, and cross-tenant identifiers. |
| Storage authorization | Anonymous and unrelated users cannot list, read, overwrite, move, or delete evidence; guessed/changed object keys do not grant access. Only owner can upload into their draft path. Reviewers can read only evidence for assigned reviewable submissions. Expired signed URLs fail. |
| Upload validation | Reject unsupported types (including SVG/HTML), oversized files, empty files, excessive attachment count, mismatched declared/actual metadata, and incomplete uploads at finalization. Verify private cache/content handling and selected EXIF/scanning behavior before enabling production uploads. |
| Privacy and logging | Confirm public API responses exclude emails, private membership, evidence metadata, and report details. Inspect logs/traces for cookies, tokens, request bodies, names, signed URLs, and evidence; verify none are recorded. |
| Audit integrity | Application identities cannot update/delete audit rows or forge actor IDs. Verify role changes, publication, submission, review, and privileged access have attributable events, with no sensitive payloads. |
| Browser/API protections | Reject cross-origin mutation requests and state-changing GETs; apply request-size limits, pagination bounds, and rate limits to authentication-sensitive and abuse-prone operations. |
| Recovery and deployment | Preview credentials/data are isolated from production; production secrets are absent from client assets and repository; restore a backup and verify migration rollback/forward procedures before launch. |

Resolve the upload metadata strategy, malware scanning decision, retention schedule, email delivery configuration, backup/recovery targets, and operational access model before production. Do not treat a passing test suite as a substitute for manual policy review.
