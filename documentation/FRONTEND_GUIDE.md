# Frontend Guide

**Status:** Initial frontend implementation guide. No authentication or backend behavior is implemented.

## Technology

- Next.js App Router
- Strict TypeScript
- Tailwind CSS
- ESLint
- Lucide React
- Supabase JavaScript packages as future integration dependencies

The application uses Server Components for layouts and route shells where no interaction is required. Interactive navigation, authentication placeholders, and language switching use Client Components.

## Source structure

```text
src/
  app/
    (public)/             # public landing route
    (auth)/               # login and registration placeholders
    (dashboard)/          # dashboard placeholder
    globals.css
    layout.tsx
    loading.tsx
    error.tsx
    not-found.tsx
  components/
    ui/                   # reusable button, card, badge primitives
    layout/               # public and dashboard navigation
    shared/               # brand, language switcher, auth preview
  config/                 # non-secret environment configuration
  i18n/                   # dictionaries and language state
  lib/
    supabase/             # future browser integration boundary
    utils/
    validations/          # future runtime form schemas
  types/                  # shared UI and domain-adjacent types
```

Route directories are grouped for layout separation. Route groups do not change the public URL:

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/login` | Authentication placeholder |
| `/register` | Registration placeholder |
| `/dashboard` | Dashboard preview |

No route presents authentication or API activity as completed functionality.

## Design system

The visual tokens live in `src/app/globals.css` and Tailwind's `@theme` configuration. Core tokens include:

- Ink: primary text and dark surfaces
- Emerald: primary accent and active states
- Mint: soft positive emphasis
- Saffron: attention and secondary accent
- Surface: page backgrounds
- Line: borders and dividers
- Radius: small, medium, and large component radii
- Shadow: restrained card elevation

Use semantic component classes and reusable primitives rather than repeating long utility combinations. Keep at least 44px targets for primary actions and navigation.

The default English font stack uses a system sans-serif. Bangla rendering uses Noto Sans Bengali, Hind Siliguri, Vrinda, SolaimanLipi, or another installed Bangla-compatible fallback. This repository does not fetch a remote font.

## Language readiness

- `src/i18n/dictionaries/en.ts` contains English copy.
- `src/i18n/dictionaries/bn.ts` contains Bangla copy.
- `src/i18n/language-provider.tsx` owns the preference and persists it to local storage.
- `src/i18n/index.ts` provides dictionary lookup.
- `src/types/i18n.ts` types the dictionaries.

Interface text should be added to dictionaries rather than embedded in components. Dynamic user-generated content should never be translated or interpreted automatically in the UI.

The language provider updates `document.documentElement.lang`. Because language state is persisted only in the browser, server-side preference persistence will require an authenticated user and cookie-backed implementation in a later task.

## Component conventions

- Use semantic HTML and accessible labels.
- Keep form controls associated with explicit labels.
- Do not use `div`/`span` as a button.
- Use visible keyboard focus, sufficient contrast, and polite status regions where appropriate.
- All icon-only controls need an accessible label.
- Disabled auth controls clearly communicate that behavior is preview-only.
- Keep loading, error, and not-found UI outside feature components.
- Avoid animation when `prefers-reduced-motion` is enabled.

## Dashboard and placeholder data

Dashboard metrics and community/task names are static preview content. A visible preview notice prevents them from being mistaken for account data. Do not connect this dashboard to fake API endpoints or claim an API result.

When Supabase is introduced, replace preview content with request-scoped Server Component queries or explicitly loading client queries. Private reads must rely on RLS and server-side authorization.

## Supabase readiness

`src/lib/supabase/client.ts` exposes a browser-client factory only. It throws a clear local configuration error if invoked without public environment values.

The repository includes `.env.example` for public Supabase values only:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Never add a service-role key to a `NEXT_PUBLIC_*` variable or browser code.
