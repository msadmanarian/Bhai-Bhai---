# User Flows

These flows describe intended behavior, not implemented screens or features. Each flow must be validated with users in Bangla and English, including mobile and low-bandwidth conditions.

Flows 2–8 describe product direction and include future capabilities. The MVP is limited to the community task and review flow in section 10; public task discovery, invitation-only access, organizations, points, achievements, and moderation queues are deferred.

## 1. Role and access principles

- A user may have multiple roles, each scoped to a community or task.
- Public browsing does not grant access to private task details, member lists, submissions, or evidence.
- Task ownership does not make a creator a reviewer of their own submission.
- Organization administration is scoped to the organization's communities and does not grant cross-organization access.
- Platform administration is a separate, exceptional operational permission with audit logging.

## 2. Guest discovers a public task

```mermaid
flowchart TD
    A[Open public task listing] --> B[Filter or search]
    B --> C[View public task details]
    C --> D{Join requires account?}
    D -->|Yes| E[Sign in or register]
    D -->|No / browsing only| F[Continue browsing]
    E --> G[Return to task]
    G --> H[Review eligibility, dates, evidence, visibility]
    H --> I[Join task]
```

The public task page shows enough information to decide whether to join, but does not reveal participants' private information. If authentication is required, return the user to the task after successful sign-in without losing their place.

## 3. Participant joins and submits

1. Open a task from discovery, an invitation, or a community.
2. Review task rules, capacity, dates/time zone, evidence expectations, reviewer process, and any public visibility.
3. Join if eligible and space is available; receive a clear confirmation or reason for failure.
4. Complete the real-world activity.
5. Submit requested evidence, with explicit guidance about what will be visible and to whom.
6. See upload progress and a retry path; receive confirmation only once evidence is durably recorded.
7. Track pending, changes-requested, approved, rejected, withdrawn, or appealed status as applicable.
8. View the decision reason and next action. If approved, see the associated point/achievement ledger entry and activity history.

The participant can withdraw or revise only when the task's published rules allow it. The platform should explain when a submission becomes locked for review.

## 4. Creator publishes and manages a task

1. Select a community or personal context and verify creator permission.
2. Create a draft with a plain-language completion definition, audience, dates, capacity, evidence rules, review method, and scoring.
3. Choose public, community-restricted, or invitation-only access.
4. Preview the participant experience in the selected language(s).
5. Publish after required fields and policy checks pass.
6. Invite eligible users or share the public task page.
7. Monitor participation and review progress without exposing evidence to unauthorized users.
8. Make permitted changes; show participants the change history and request reconfirmation when material rules change.
9. Close or archive the task; retain records according to policy.

## 5. Reviewer reviews a submission

1. Open a review queue limited to assigned tasks.
2. Select a submission and confirm the reviewer is authorized and is not the submitter.
3. Read the task rubric and the participant's submitted evidence.
4. Choose approve, reject, or request changes; include a clear reason and rubric outcome.
5. Confirm the decision. The platform records actor, time, decision, and reason.
6. On approval, award configured points at most once; notify the participant.
7. If disputed, route an appeal to a different authorized reviewer or escalation path.

The interface should distinguish missing evidence from evidence that does not satisfy the task, and should not encourage reviewers to collect unnecessary personal information.

## 6. Community or organization administrator manages members

1. Open the administrator's own community/organization.
2. Invite or review join requests.
3. Assign least-privilege roles within that scope and explain the permission.
4. Review member and role history where authorized.
5. Suspend, remove, or restore access with a reason and appeal route.
6. View aggregated activity reports; access individual evidence only when separately authorized and necessary.

Role changes should take effect promptly and be auditable. Removing a role must not silently delete participation or ledger history.

## 7. Reporting and moderation

1. User reports a task, submission, or account and selects a reason.
2. The reporter receives a reference and expectation for follow-up; their identity is hidden from reported users by default.
3. An authorized moderator reviews only the information needed for triage.
4. Moderator records an outcome, reason, and any restriction or escalation.
5. Affected users receive an appropriate notice and appeal path, subject to safety exceptions.
6. The system preserves an audit record while applying the defined retention policy.

## 8. Account, privacy, and language controls

- User can change interface language and notification preferences.
- User can inspect what profile and activity information is visible to guests and communities.
- User can request export, correction, or deletion through a documented flow.
- Consent is requested at the point of use for optional sensitive data, such as location or public evidence.
- Account recovery and sign-out are accessible from mobile and do not expose private task data.

## 9. Error and edge cases to design

- Task closes, reaches capacity, or changes rules while a participant is joining.
- Upload is interrupted, duplicated, rejected by type/size validation, or stored but not attached to a submission.
- Reviewer loses assignment or role while a review is open.
- Participant and reviewer submit overlapping changes.
- Review is appealed or reviewer decision is reversed.
- Notification provider fails after a durable state change.
- User loses network access during a state-changing action and retries.
- A user has different roles in overlapping communities.
- User changes language while content is partially translated or mixed-language.
- User deletes an account while a task, moderation case, or legal retention obligation is active.

## 10. MVP end-to-end workflow

1. User A registers with email/password through Supabase Auth and initializes a minimal profile.
2. User A creates an open community. A trusted database operation atomically creates the community, active membership, and scoped `community_admin` grant.
3. User B registers and joins that public/open community as a member. The join operation cannot accept a role from the client.
4. User A creates and publishes a community-only task. Published task rules are immutable in the MVP.
5. User B joins while the task is published and available; capacity checks, if configured, are atomic.
6. User B creates a submission, uploads allowed text/image evidence to private storage, and finalizes it.
7. User A or an explicitly assigned reviewer reviews the submission. The submitter cannot review their own work.
8. A decision and participant notification are committed together. Feedback is available to the participant; attachments remain private.
9. If approved, the submission appears in User B's activity history. No point or achievement award is implied.

Every step is authorized using the authenticated identity, active community membership, scoped role/assignment, and current resource state. RLS and Storage policies independently deny cross-user and cross-community access.
