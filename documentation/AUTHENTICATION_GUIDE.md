# Authentication Guide

**Status:** Implementation guide for the Supabase email/password foundation.

## 1. Implemented flow

- `/register` posts to `POST /api/auth/register`.
- `/login` posts to `POST /api/auth/login`.
- `/api/auth/logout` signs out the current server-bound session.
- `/forgot-password` requests password recovery by email.
- `/auth/callback` exchanges an email/PKCE code for a session.
- `/reset-password` posts the new password to `POST /api/auth/reset-password`.
- `src/proxy.ts` refreshes cookies and redirects unauthenticated dashboard requests.

The browser and server use the public/publishable Supabase key. No service-role key is used.

## 2. Session handling

`src/lib/supabase/server.ts` creates a request cookie-bound server client using `@supabase/ssr` and `cookies()`. `src/lib/supabase/client.ts` creates the browser client.

The proxy uses the Next.js 16 `proxy.ts` convention. It calls `auth.getUser()` through Supabase to verify the identity. The presence of a route or cookie is not authorization. Server Pages/Route Handlers must still use verified identity and database RLS.

## 3. Profile creation

The `handle_new_auth_user` trigger runs after an Auth user is created. It creates the minimum profile:

- Auth user ID
- Display name from `raw_user_meta_data.display_name` or email prefix
- Language preference of `bn` or `en`

The trigger is security-definer and fixed to an empty `search_path`. It does not grant roles or create communities. The profile display name is user-editable, but it is not an authorization source.

## 4. Registration and login behavior

- Runtime validation uses Zod before requests are sent.
- Password policy in the UI/API is at least 8 characters and at most 72 characters.
- Supabase project policy may require stronger values.
- Login errors are mapped to useful generic messages.
- Registration redirects to login when email confirmation is required.
- Registration redirects to dashboard only when Supabase returns a session.
- Invalid or missing sessions are redirected to login or a configuration notice.

The app does not claim that email delivery is successful; it reports the Supabase response and asks users to check email when required.

## 5. Password recovery

Recovery responses are intentionally general. The callback accepts only a `/reset-password` next path and exchanges the code for a server session. The reset route verifies `auth.getUser()` before calling `updateUser`.

Recovery callback URLs must be allow-listed in Supabase Auth settings.

## 6. Logout

Desktop and mobile logout controls call `POST /api/auth/logout`. The server calls Supabase `signOut` and the browser is redirected to `/`.

## 7. Security boundaries

- Route Handlers validate same-origin requests where applicable.
- Route handlers derive actor identity from the Supabase session.
- Role or permission fields are never accepted from auth forms.
- Profile updates are limited to the profile RLS policy and may not change `user_id`.
- Auth metadata is not treated as a role.
- A user with a valid session is not automatically a community administrator or reviewer.

## 8. Testing

Use synthetic accounts only. Required tests include registration, confirmation, login, invalid credentials, session refresh, logout, recovery, callback failure, profile trigger creation, profile isolation, and direct role-write denial. No test result is claimed until executed.
