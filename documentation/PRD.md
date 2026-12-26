# Product Requirements Document

**Product:** Bhai Bhai  
**Status:** Initial proposal; requirements require validation with intended users  
**Audience:** Product, design, engineering, operations, and research teams

## 1. Vision and problem

Bhai Bhai helps people organize and complete real-world tasks together. It provides a shared place to publish a challenge, invite or recruit participants, collect completion evidence, review submissions, recognize contributions, and maintain an activity history.

The initial audience is in Bangladesh: individuals, families, students, university clubs, and organisations. The product should work well on mobile devices, support Bangla and English, and avoid assuming reliable high-speed connectivity or high digital literacy.

The product should make participation and verification more transparent, not replace community judgment or make unsupported claims about trustworthiness.

## 2. Goals and non-goals

### Goals

- Let organizers create clear, bounded tasks and challenges with eligibility, dates, evidence rules, and review rules.
- Support open/public discovery and private participation through invitations or community membership.
- Let participants join, submit evidence, track status, and understand review decisions.
- Give authorized reviewers an auditable, consistent review workflow.
- Recognize verified participation with configurable points and achievements without implying that points are money or a universal measure of worth.
- Help communities manage members, roles, activity, and reports.
- Deliver accessible, bilingual, mobile-first experiences.
- Minimize personal data collection and keep evidence access limited to the people who need it.

### MVP boundary

The first release is limited to one complete community workflow: register; create an open community; join it; publish a community-only task; join the task; submit text/image evidence; receive a human review decision and in-app feedback; and see approved work in personal activity history. Community creation grants the creator a scoped community-admin role; task review is by the creator or a reviewer explicitly assigned to that task, never by the submitter.

Public task discovery, invitation-only communities/tasks, organizations, comments or chat, external notifications, points, achievements, leaderboards, automated verification, and research/analytics features are deferred. Existing requirements elsewhere in this PRD describe the product direction, not a commitment to include those items in the MVP. See [the implementation blueprint](IMPLEMENTATION_BLUEPRINT.md) and [API contract](API_CONTRACT.md) for the initial boundaries.

### Non-goals for the initial release

- Payments, cash prizes, financial accounts, or a public marketplace.
- Automated decisions that approve/reject evidence or determine sanctions.
- A universal social network, public ranking of personal trustworthiness, or unrestricted public profiles.
- Facial recognition, biometric identification, or continuous location tracking.
- Real-time offline synchronization as a guaranteed capability.
- Claims that the product prevents fraud or objectively proves that an activity occurred.

## 3. Users and roles

One account may hold multiple roles, and a person's role is scoped to a community or task. A role in one community grants no authority in another.

| Role | Scope and permissions |
| --- | --- |
| Guest | Browse public task summaries and public community information; view only explicitly public profiles or histories. Cannot join, submit, review, or access private evidence. |
| Registered participant | Manage own profile and consent settings; join eligible tasks; submit, edit where allowed, or withdraw own submissions; view own status, decisions, points ledger, and history; report content or users. |
| Task creator | Create and manage tasks they own, subject to community rules; invite participants; see submissions for their tasks; assign reviewers where permitted; publish results. A creator should not approve their own submission. |
| Reviewer | Review submissions only for tasks and communities to which they are assigned; request changes, approve, or reject with a reason; view only evidence necessary for assigned reviews; cannot alter task ownership or grant roles. |
| Organisation administrator | Manage the organization's settings, communities, and membership; assign scoped community administrators and reviewers; see organization-level operational summaries. Access to individual evidence or private participant data requires a separate, explicit operational need and permission. |
| Platform administrator | Operate the service, address platform-level abuse and reliability issues, and manage platform configuration. Access to user content should be exceptional, purpose-limited, audited, and restricted; platform administration is not a routine review role. |

Community-level permissions should be represented as grants, not a single global role field. A participant can be a reviewer in one community and a regular participant in another.

## 4. Product principles and constraints

- **Bilingual by design:** Interface strings are localized; user-authored content can be in either language or mixed language. Do not assume machine translation is authoritative.
- **Accessible:** Target WCAG 2.2 AA as a design and verification goal; support keyboard and screen-reader use, sufficient contrast, text resizing, and clear error messages.
- **Mobile and low bandwidth:** Responsive layouts, compressed previews, upload progress, retryable uploads, and text-first task content. Do not promise offline submission until designed and tested.
- **Privacy by default:** Evidence and private task membership are not public unless the user and task rules explicitly make selected information public.
- **Human accountability:** Review decisions and moderation actions have an attributable actor, timestamp, reason, and relevant policy context.
- **Fairness:** Publish eligibility, deadlines, evidence requirements, review expectations, and scoring rules before a user joins.

## 5. Core functional requirements

### 5.1 Authentication and profiles

- Register and sign in using the authentication methods selected for the initial launch.
- Support account recovery and secure session termination.
- Maintain a minimal profile with display name and optional profile details; do not require public exposure of legal name.
- Provide language preference, notification preferences, consent records, and account export/deletion request paths.
- Explain when a profile field or activity may be visible to a community or the public.
- Prevent an account from being used to bypass community-level restrictions without an appeal/review process.

### 5.2 Task creation and discovery

- Create a draft with title, description, language, task category, start/end times, participation cap (optional), eligibility, evidence instructions, review method, scoring rule, and visibility.
- Validate that published tasks have a clear completion definition, deadline/time zone, and review expectations.
- Allow creators to edit drafts. For published tasks, make rule-changing edits visible and preserve a version or change history; define whether affected participants must reconfirm.
- Discover public tasks using search and filters such as location area (only if supplied/appropriate), category, date, language, and community.
- Provide public task summaries without exposing private member lists, private submissions, or unconsented personal information.
- Support invitation-only and community-restricted tasks as well as public tasks.

### 5.3 Participation

- Show eligibility, capacity, task rules, deadlines, visibility, and evidence expectations before joining.
- Record a participant's join/leave state and relevant timestamps.
- Enforce task capacity and eligibility consistently under concurrent requests.
- Allow withdrawal where task rules permit; communicate consequences and preserve an audit history.
- Prevent participation in a task that is closed or unavailable to the user.

### 5.4 Submission and evidence

- Accept the evidence types configured by a task: text, image/file, or link; do not enable location evidence by default.
- Enforce file type, size, and count limits; provide upload progress, retry, and clear validation errors.
- Keep uploaded evidence private and accessible only to its owner and authorized reviewers until an explicit, informed publication choice is made.
- Associate each submission version with its creator, timestamp, status, and evidence references.
- Allow edits/resubmission only under the task's stated rules and retain enough history to explain review outcomes.
- Support withdrawal and deletion/retention requests according to defined policy and legal requirements.

### 5.5 Review and verification

- Restrict review queues to assigned reviewers and permitted task/community scopes.
- Display task rules alongside a submission; show only relevant evidence.
- Allow approve, reject, or request changes, with a reason and optional rubric.
- Notify the participant of the decision, reason, and next action.
- Preserve append-only review events; corrections are new events rather than silent rewrites.
- Avoid self-review by default. Define an alternate reviewer path for small communities.
- Provide an appeal or escalation route for disputed decisions.

### 5.6 Points, levels, achievements, and activity history

- Use a transparent, versioned scoring configuration per task or community.
- Award points only after an eligible approval and record awards in an idempotent ledger.
- Record reversals as compensating entries, not destructive edits.
- Treat levels and achievements as configurable recognition; explain award criteria.
- Avoid public leaderboards by default. Where enabled, make participation opt-in and disclose the displayed fields.
- Show users their own activity history and allow communities to see only the information needed for their purpose.

### 5.7 Communities and organisations

- Create communities and optionally associate them with an organisation.
- Support invitation, request-to-join, approval, suspension, and removal flows.
- Assign roles per community, with least privilege and role-change history.
- Allow organisation administrators to manage communities and members within their organization boundary.
- Do not let organization membership imply access to another organization's data.

### 5.8 Notifications

- Notify users about invitations, task changes, deadlines, submission status, review requests, and moderation/account actions.
- Support in-product notifications and, subject to consent and operational readiness, email or other channels.
- Let users manage non-essential notification preferences.
- Avoid putting sensitive evidence or detailed private information into notification content.
- Make retries and delivery failures observable without exposing notification tokens.

### 5.9 Reporting and moderation

- Let users report tasks, submissions, comments (if enabled), or accounts with a category and optional explanation.
- Provide authorized moderators a queue, evidence minimization, action options, reason codes, and escalation.
- Distinguish content moderation, account enforcement, and task review.
- Inform affected users of actions and provide an appeal path unless doing so would create a documented safety risk.
- Record moderation actions and prevent unauthorized access to reporter identity.

### 5.10 Analytics and history

- Provide organizers with aggregate activity and completion summaries for their own communities/tasks.
- Keep operational analytics separate from research datasets.
- Minimize analytics identifiers; avoid collecting precise location or unnecessary behavioral data.
- Document retention, access, and deletion for event and audit data.
- Do not present completion counts as proof of real-world impact without a valid measurement design.

## 6. Quality requirements

- **Security:** PostgreSQL row-level security (RLS) for client-accessible data; server-only privileged credentials; explicit storage authorization; audit logs for sensitive actions.
- **Reliability:** No duplicate point awards under retries; safe handling of concurrent joins, submissions, and reviews; backups and recovery objectives set before production.
- **Performance:** Define measurable mobile performance budgets during design; optimize for low-end devices and constrained networks.
- **Accessibility:** Design and test against WCAG 2.2 AA targets, with manual review for key flows.
- **Localization:** Store timestamps consistently, render in the user's chosen locale/time zone, support Bangla Unicode and text input, and avoid concatenated translation strings.
- **Observability:** Error reporting and operational metrics must not capture evidence contents, credentials, or unnecessary personal data.
- **Maintainability:** Type-safe boundaries, reviewed schema migrations, documented role policies, and automated tests for authorization and state transitions.

## 7. Initial success measures

Measures are hypotheses to validate, not current results:

- Task creation completion and time-to-publish.
- Join-to-submission and submission-to-decision conversion.
- Median and percentile review turnaround time.
- Share of submissions requiring resubmission or appeal, segmented carefully for fairness.
- Participant return rate over defined periods, with clear opt-in/retention policy.
- Task completion and repeat participation by language, device class, and connectivity conditions.
- Accessibility task completion and observed barriers in usability testing.
- Reports, upheld appeals, duplicate flags, and reviewer agreement, interpreted with context.

Avoid optimizing only for volume or points; combine speed and engagement measures with fairness, user comprehension, safety, and privacy indicators.

## 8. Open product decisions

- Minimum age, age assurance, parental/guardian involvement, and safeguards for minors.
- Initial sign-in methods and whether phone-number verification is required.
- Initial launch geography and location precision, if any.
- Which evidence types are enabled in the first release and file limits.
- Task and submission state transition details, appeal timelines, and reviewer service expectations.
- Default visibility of activity, achievements, and profiles.
- Points, levels, achievement ownership, and anti-abuse policy.
- Supported notification channels and consent language.
- Retention periods, deletion exceptions, and data export format.
- Whether comments, messaging, or external links are in scope.
- Moderation staffing, incident response, and operational support model.

## 9. Acceptance criteria for a first usable release

- A user can sign up, set language preferences, and understand profile visibility.
- A creator can publish a task with explicit participation, evidence, deadline, and review rules.
- An eligible participant can join and submit evidence without evidence being public by default.
- An authorized reviewer can reach a reasoned decision; the participant can see the outcome and appeal/escalate.
- An approval can generate exactly one explainable points-ledger event.
- Community-scoped role and evidence access are tested for both allowed and denied cases.
- Core flows are usable in Bangla and English on mobile, keyboard, and screen reader.
- Account, evidence, and notification privacy controls and operational ownership are documented.
