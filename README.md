# Bhai Bhai

Bhai Bhai is a proposed mobile-first platform for creating and participating in real-world tasks and challenges. It is intended for individuals, families, students, university clubs, and organisations, initially with a focus on Bangladesh.

Participants can discover public activities or join private, invitation-based ones; submit evidence of completion; and receive a decision from an authorized reviewer. Communities can organize activities, recognize contributions, and keep a history of participation. The product is planned in Bangla and English, with accessible, low-bandwidth-friendly experiences.

## Project status

This repository contains the frontend foundation, Supabase authentication integration, community/task lifecycle implementation, database migrations, and product planning documents. Supabase and database behavior require project credentials and migration application. It does not contain evidence submissions, review workflows, payments, AI features, or a deployment.

## Product principles

- Make participation understandable and useful on mobile devices and slower connections.
- Support Bangla and English from the start, including mixed-language content where practical.
- Make task rules, evidence requirements, review outcomes, and point awards transparent.
- Give users control over personal data and evidence, with private-by-default handling for sensitive material.
- Scope community roles to the community where they apply; do not treat a role in one group as a platform-wide role.
- Keep automated assistance advisory: people make consequential verification and moderation decisions.

## Proposed technical direction

The initial direction is Next.js App Router, strict TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, and Storage), Vercel, and GitHub. The implementation blueprint and decision records define the intended MVP boundaries; these services have not been configured.

## Documentation

- [Product requirements](documentation/PRD.md)
- [System architecture](documentation/ARCHITECTURE.md)
- [User flows](documentation/USER_FLOWS.md)
- [Database design](documentation/DATABASE_DESIGN.md)
- [Security principles and threats](documentation/SECURITY.md)
- [Research plan](documentation/RESEARCH_PLAN.md)
- [Development roadmap](documentation/ROADMAP.md)
- [Implementation blueprint](documentation/IMPLEMENTATION_BLUEPRINT.md)
- [Database schema reference](documentation/DATABASE_SCHEMA_REFERENCE.md)
- [API contract](documentation/API_CONTRACT.md)
- [Architecture decision records](documentation/ARCHITECTURE_DECISIONS.md)
- [Frontend guide](documentation/FRONTEND_GUIDE.md)
- [Setup guide](documentation/SETUP_GUIDE.md)
- [Supabase setup](documentation/SUPABASE_SETUP.md)
- [Authentication guide](documentation/AUTHENTICATION_GUIDE.md)
- [Database migrations](documentation/DATABASE_MIGRATIONS.md)
- [Security test results](documentation/SECURITY_TEST_RESULTS.md)
- [Community guide](documentation/COMMUNITY_GUIDE.md)
- [Task management guide](documentation/TASK_MANAGEMENT_GUIDE.md)
- [Feature test results](documentation/FEATURE_TEST_RESULTS.md)
- [Participant guide](documentation/PARTICIPANT_GUIDE.md)
- [Submission workflow](documentation/SUBMISSION_WORKFLOW.md)
- [Storage security](documentation/STORAGE_SECURITY.md)
- [Submission test results](documentation/SUBMISSION_TEST_RESULTS.md)

## Authentication setup

The repository includes browser/server Supabase SSR clients, Next.js proxy session handling, email registration/login/logout/recovery Route Handlers, and foundational PostgreSQL/RLS migrations.

No remote project credentials are included. Copy `.env.example` to `.env.local` and add only the public project URL and publishable key. Apply migrations only to a project you own or are authorized to manage, using [Supabase setup](documentation/SUPABASE_SETUP.md).

## Ownership and contribution

The intended product is proprietary. No open-source license is granted by this repository's planning documents. Copyright, trademark, contributor, and research-artifact ownership should be confirmed before accepting external contributions or publishing research materials. See [Security and ownership](documentation/SECURITY.md).

## Status of assumptions

These documents describe a proposed initial product, not implemented behavior. Important unresolved choices—including age policy, authentication methods, exact point rules, data retention, and operating model—are recorded in the relevant documents and should be resolved through product and user research before implementation.

## Local setup

### Requirements

- Node.js 20.9 or newer
- npm 10 or newer

### Start the frontend foundation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Supabase environment values are optional for this frontend-only foundation. The application does not connect to Supabase or perform authentication until a later implementation task.

### Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

See [Frontend Guide](documentation/FRONTEND_GUIDE.md) and [Setup Guide](documentation/SETUP_GUIDE.md) for structure and implementation conventions.
