# Supabase Setup

**Status:** Manual setup guide. No Supabase project or credentials are configured by this repository.

## 1. Required project configuration

Create or select a Supabase project only after confirming region, data-processing terms, costs, and account ownership. Configure:

- Email/password authentication enabled.
- Email confirmation enabled for production.
- Email templates for confirmation and password recovery in English and Bangla where supported.
- Site URL set to the production origin.
- Redirect URLs include the exact callback:
  - `https://<production-host>/auth/callback`
  - `http://localhost:3000/auth/callback` for local development
- Recovery callback may use `/auth/callback?next=/reset-password`.
- The public URL and publishable key are added to environment variables. Never create or distribute a service-role key to the Next.js app.

## 2. Environment variables

Copy `.env.example` to `.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Do not put `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or signing keys in `NEXT_PUBLIC_*` variables or client code.

## 3. Apply migrations

Supabase CLI:

```bash
supabase login
supabase init
supabase link --project-ref <project-ref>
supabase db push
```

If the CLI is unavailable, run the SQL migrations in filename order through a reviewed Supabase SQL Editor session:

1. `20261226140000_bhai_bhai_foundation.sql`
2. `20261226140100_bhai_bhai_rls.sql`

Stop if either migration reports an error. Do not apply an edited or partially applied migration to a shared environment.

## 4. Dashboard settings

Before authentication testing:

- Confirm email confirmation policy.
- Add exact local and production redirect URLs.
- Configure password strength, abuse protection, and rate limits as available.
- Confirm SMTP/provider ownership and test only synthetic accounts.
- Review Auth hooks and user metadata settings; the app does not require role claims.
- Enable relevant access logs and retention in line with the security model.

## 5. Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Visit `/login` and `/register`. Forms remain unusable for real authentication until valid public project values are configured. The app must not attempt a fake sign-in or claim a remote connection.

## 6. Verification gates

Before a pilot:

- Test profile trigger creation after real synthetic registration.
- Verify email confirmation and recovery callbacks.
- Execute RLS verification for anon and multiple authenticated users.
- Confirm direct role writes fail.
- Confirm private-community and private-submission assumptions remain blocked.
- Rotate and remove every accidentally exposed secret.

The repository has not executed any remote connection or migration in this task.
