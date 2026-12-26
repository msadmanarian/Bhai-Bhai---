# Setup Guide

## Prerequisites

- Node.js 20.9 or newer
- npm 10 or newer
- A current browser for local UI checks

No Supabase project, database, credentials, or deployment configuration is required for the frontend foundation.

## Install

From the repository root:

```bash
npm install
```

Create a local environment file only if Supabase integration will be tested:

```bash
cp .env.example .env.local
```

Add only the public Supabase URL and publishable key. Do not add database passwords or service-role credentials.

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

Available routes:

- `/` — public landing page
- `/login` — login placeholder
- `/register` — registration placeholder
- `/dashboard` — authenticated session-aware dashboard
- `/communities` — community discovery
- `/communities/new` — community creation
- `/dashboard/communities` — current user's communities
- `/dashboard/tasks` — current user's tasks

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

To serve a completed production build locally:

```bash
npm run build
npm run start
```

## Responsive validation

Before future UI changes are accepted, manually check:

- 360px mobile
- 390px mobile
- 768px tablet
- 1440px desktop

Test keyboard focus, reduced-motion behavior, Bangla text, form labels, navigation, and horizontal overflow. Browser automation may also run against the local route set, but it is not required for this documentation-only setup stage.

## Supabase note

The repository now includes Supabase browser/server client helpers, Auth Route Handlers, a Next.js `proxy.ts` session refresh layer, foundational migrations, RLS policies, password recovery routes, community/task Route Handlers, and their UI pages.

It does not create a remote Supabase project or apply migrations automatically. Copy `.env.example` to `.env.local`, add only public Supabase project values, and follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md). Authentication and database features require a real Supabase project and dashboard configuration.

No service-role key, database password, database table, remote account, or remote session is created by this task. Submission/task functionality remains unimplemented.
