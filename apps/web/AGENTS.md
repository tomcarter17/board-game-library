# Frontend (`apps/web`)

**Framework:** TanStack Start (SSR, Vite). Dev server runs on `http://localhost:3000`. The browser never calls the API directly: it calls this app's `/api/*` route (`src/routes/api/$.ts`), which forwards to the API's `/api/*` (`proxyApiRequest` in `src/api/server.ts`) with the session cookie. SSR calls the API at `API_URL` itself, passing on the visitor's cookie (`getServerApiHeaders`). Both add `PROXY_SECRET`, without which the API won't answer, and the browser's IP address for rate limiting. The API checks the session cookie on every request, and requires an allowed `Origin` on requests that change state; SSR sends this app's origin when the browser didn't, so **route loaders must never change state**. See docs/adr/0003. The mobile app goes through the same `/api` proxy: it keeps the session cookie in secure storage and sends it as a header, with `Origin: boardgamelibrary://`, which the API trusts through `APP_ORIGINS` (docs/adr/0005). So keep forwarding `cookie` and `origin` in `FORWARDED_REQUEST_HEADERS`. Keep `src/api/server.ts`, `src/api/server-env.ts` and `src/auth/server.ts` server-only: each starts with `import "@tanstack/react-start/server-only"`, so the build fails if browser code imports it directly. Add the same marker to any new module that must never reach the browser. API calls go through the typed Hono RPC client in `src/api/` (`@board-game-library/api/client`), by way of `@board-game-library/data`; request schemas come from `@board-game-library/api/schemas`.

**Routing:** TanStack Router with file-based routing in `src/routes/`. Route tree is auto-generated (`routeTree.gen.ts` — do not edit manually). `__root.tsx` holds the document shell and `<head>` metadata. Pages that need a signed-in user live under `src/routes/_authed/` (`/` game list, `/games/$gameId` detail, `/groups`, `/groups/$groupId`, `/join/$token` invite links, `/settings`); the `_authed.tsx` layout checks the session in `beforeLoad`, redirects to `/auth/sign-in?redirect=…` when signed out, and renders the sidebar. `/auth/sign-in`, `/auth/sign-up`, `/privacy` and `/terms` are public.

**Not-found and error pages:** in `src/features/errors/`, which lays out the messages shared with the mobile app (`packages/ui/src/status`). They're set as the router's defaults in `src/router.tsx`. `src/routes/$.tsx` catches every unknown URL and answers with a 404. A loader for a page with an ID in its URL must wrap its queries in `orNotFound()` (`src/utils/or-not-found.ts`), so a missing or hidden game or group is a 404 rather than an error. Both pages keep the sidebar inside `AppLayout`. Never show the error itself; the server logs it.

**Auth:** Better Auth, running in the API (`apps/api/src/auth/`), with email and password sign-in. `src/auth/client.ts` (browser-only, created lazily, `better-auth/client`) calls this app's `/api/auth/*`, which the `/api` proxy forwards to the API, so session cookies are first-party. Server code reads the session with `getSessionUser()` from `src/auth/server.ts` (server-only); route guards use the `getSession` server function in `src/auth/session.ts`. Always pass post-sign-in redirects through `getSafeRedirect()`. Server env: `API_URL` and `PROXY_SECRET` (32+ chars, the same as the API's).

**Privacy policy and terms:** in `src/features/legal/`. The privacy policy describes what the app really does, so **update it and its date in the same change** when you collect something new, keep it longer, show it to other people, add a cookie, or send data to another company (email, analytics, error tracking). `CONTACT_EMAIL` in `contact.ts` is null until there's an address, and Terraform won't make the site public until it's set. New page layouts need `LegalLinks` as their footer.

**Security headers:** `src/security/headers.ts` has the ones that are the same for every response; `vite.config.ts` gives them to Nitro, so static files get them too. The Content Security Policy (`src/security/content-security-policy.ts`) has a new nonce for each request, and is sent by the global middleware in `src/start.ts`. Loading anything from another site (scripts, images, fonts, API calls) needs adding to the policy, and an inline `<script>` needs the nonce (`useRouter().options.ssr?.nonce`, as in `ThemeScript`). Keep `createCsrfMiddleware` in `src/start.ts`: with that file present, TanStack Start no longer adds it itself. `apps/e2e/tests/security-headers.spec.ts` checks all of this.

**Data fetching:** TanStack React Query, with the queries, mutations, cache invalidation, response types, typed errors and formatting in the shared `@board-game-library/data` package (`packages/data`), which the mobile app uses too. Add or change API calls there, not here. The package calls the API with this app's Hono RPC client (`getApiClient` in `src/api/client.ts`), which `getRouter()` passes to `setApiClient()`. Route loaders prefetch with `context.queryClient.query({ ...getGameListQuery(), staleTime: "static" })` for SSR. Hooks that need to navigate take a callback (e.g. `useLeaveGroup(groupId, onLeft)`, `useDeleteAccount({ signOut, onDeleted })`), and `getInviteUrl()` takes `window.location.origin`.

**Forms:** TanStack React Form with inline field validators (see `CreateGameDialog` in `packages/ui/src/games`).

**UI:** moving from Chakra UI to the shared library, `@board-game-library/ui` (`packages/ui`, docs/adr/0006), a screen at a time. Sign-in, sign-up and choosing a username use it (`features/account/components/auth-page` lays out the shared card and forms), and so do all the dialogs: each `*-modal` component here is the button that opens a shared dialog. The content of the games and groups pages (`/`, `/games/$gameId`, `/groups`, `/groups/$groupId` and `/join/$token`) uses it too. The frame around the pages (`sidebar`, `page-container`, `breadcrumbs`, `AppLayout` and the footer's `LegalLinks`) is only on the web, so it stays here, built from plain elements and the shared theme's classes. So are settings, the privacy policy and the terms. No page uses Chakra UI any more: only its provider and theme are left to remove. For a link that looks like a button, use `ButtonLink`. Icons come from `@mui/icons-material`.

Shared library:

- `vite/shared-ui.ts` has the Vite plugins it needs, used by the app, Storybook and the tests. `src/styles.css` is the Tailwind entry: it orders the CSS layers so Tailwind and Chakra UI don't override each other. Change that order only with `apps/e2e/tests/shared-ui.spec.ts` passing.
- `vite/shared-ui.ts` also makes Vite pick a component's `.web.tsx` file over the one for iOS and Android.
- `NativeStyles` and `ThemeScript` in `__root.tsx` make the server's HTML fully styled, in light and dark mode, before JavaScript runs.

Chakra UI v3 (Emotion under the hood):

- Theme in `src/theme.ts`: a custom `brand` palette (felt green) with semantic tokens, so `colorPalette="brand"` works on any component. Use semantic tokens (`bg`, `bg.subtle`, `fg`, `fg.muted`, `border`, `brand.fg`, …) rather than raw colours.
- Font: Inter, hosted by the app (`@fontsource-variable/inter`, imported in `src/styles.css`). One variable font file has every weight, and `__root.tsx` preloads it. Its CSS name is `Inter Variable`, set in `src/theme.ts` and `packages/ui/src/theme.css`.
- MUI icons size from their parent via `fontSize="inherit"`. Icon-only buttons need an `aria-label`.
- Layout is responsive: the sidebar becomes a top bar below the `md` breakpoint.
- Avoid nesting interactive elements, such as a button inside a link; use `asChild` instead, or SSR hydration fails.
- Format dates with a fixed locale and time zone so server and client output match.

**Code layout:** domain code lives in `src/features/<domain>/` (`games`, `groups`, `account`, `legal`, `errors`), mirroring the API's modules. Each domain has a `components/` folder; its data layer is in `@board-game-library/data`. `src/components/` holds only generic, domain-agnostic UI: `page-container` (breadcrumbs, title, description, actions slot), `breadcrumbs`, `sidebar`, `button-link`, and `shared-ui`, which has the shared library's stories and browser tests. Shared components must not import from `src/features/`. Features may import from each other where the UI genuinely spans domains. `src/api/` keeps this app's API client, the `/api` proxy and server env. Routes stay in `src/routes/` (file-based routing).

**Components:** one folder per component, with an `index.ts` re-export, a Storybook story, and tests where relevant. Put a new component under its domain's `components/` folder, or in `src/components/` only if it has no domain knowledge.

**State:** React Query for server state, React `useState` for local UI state. No Redux/Zustand.

## Testing

Component tests use Vitest browser mode (Playwright Chromium) with `vitest-browser-react`. Import `render` from `src/utils/test-utils.tsx`, not from `vitest-browser-react` directly: it wraps components in `ChakraProvider`, and Chakra components throw without it. Query by accessible role and name.

## Common Commands

```bash
bun dev                  # Web dev server (port 3000)
bun run test             # Component tests (headless Chromium)
bun run test:ui          # Component tests with the Vitest UI
bun run storybook        # Storybook on port 6006
bun typecheck            # Typecheck (tsc -p .)
bunx playwright install chromium-headless-shell  # Needed after Playwright upgrades
```
