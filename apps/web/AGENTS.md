# Frontend (`apps/web`)

**Framework:** TanStack Start (SSR, Vite). Dev server runs on `http://localhost:3000`. The browser never calls the API directly: it calls this app's `/api/*` route (`src/routes/api/$.ts`), which forwards to the API's `/api/*` (`proxyApiRequest` in `src/api/server.ts`) with the session cookie. SSR calls the API at `API_URL` itself, passing on the visitor's cookie (`getServerApiHeaders`). Both add `PROXY_SECRET`, without which the API won't answer, and the browser's IP address for rate limiting. The API checks the session cookie on every request, and requires an allowed `Origin` on requests that change state; SSR sends this app's origin when the browser didn't, so **route loaders must never change state**. See docs/adr/0003. The mobile app goes through the same `/api` proxy: it keeps the session cookie in secure storage and sends it as a header, with `Origin: boardgamelibrary://`, which the API trusts through `APP_ORIGINS` (docs/adr/0005). So keep forwarding `cookie` and `origin` in `FORWARDED_REQUEST_HEADERS`. Keep `src/api/server.ts`, `src/api/server-env.ts` and `src/auth/server.ts` server-only: each starts with `import "@tanstack/react-start/server-only"`, so the build fails if browser code imports it directly. Add the same marker to any new module that must never reach the browser. API calls go through the typed Hono RPC client in `src/api/` (`@board-game-library/api/client`); request schemas come from `@board-game-library/api/schemas`.

**Routing:** TanStack Router with file-based routing in `src/routes/`. Route tree is auto-generated (`routeTree.gen.ts` — do not edit manually). `__root.tsx` holds the document shell and `<head>` metadata. Pages that need a signed-in user live under `src/routes/_authed/` (`/` game list, `/games/$gameId` detail, `/groups`, `/groups/$groupId`, `/join/$token` invite links, `/settings`); the `_authed.tsx` layout checks the session in `beforeLoad`, redirects to `/auth/sign-in?redirect=…` when signed out, and renders the sidebar. `/auth/sign-in` and `/auth/sign-up` are public.

**Auth:** Better Auth, running in the API (`apps/api/src/auth/`), with email and password sign-in. `src/auth/client.ts` (browser-only, created lazily, `better-auth/client`) calls this app's `/api/auth/*`, which the `/api` proxy forwards to the API, so session cookies are first-party. Server code reads the session with `getSessionUser()` from `src/auth/server.ts` (server-only); route guards use the `getSession` server function in `src/auth/session.ts`. Always pass post-sign-in redirects through `getSafeRedirect()`. Server env: `API_URL` and `PROXY_SECRET` (32+ chars, the same as the API's).

**Data fetching:** TanStack React Query with Ky HTTP client (`src/api/client.ts`). Query keys in `src/api/query-keys.ts`, query/mutation functions in each domain's `api.ts` (e.g. `src/features/games/api.ts`). Route loaders use `ensureQueryData()` for SSR-ready prefetching. Query keys are built as `[QUERY_KEYS.GAMES]`, so invalidate with that same shape (`queryKey: [QUERY_KEYS.GAMES]`), not `QUERY_KEYS.GAMES` on its own.

**Forms:** TanStack React Form with inline field validators (see `features/games/components/create-game-modal`).

**UI:** Chakra UI v3 (Emotion under the hood), with icons from `@mui/icons-material`.

- Theme in `src/theme.ts`: a custom `brand` palette (felt green) with semantic tokens, so `colorPalette="brand"` works on any component. Use semantic tokens (`bg`, `bg.subtle`, `fg`, `fg.muted`, `border`, `brand.fg`, …) rather than raw colours.
- Font: Inter, loaded from Google Fonts in `__root.tsx`.
- MUI icons size from their parent via `fontSize="inherit"`. Icon-only buttons need an `aria-label`.
- Layout is responsive: the sidebar becomes a top bar below the `md` breakpoint.
- Avoid nesting interactive elements (e.g. a `Button` inside `Dialog.Trigger`); use `asChild` instead, or SSR hydration fails.
- Format dates with a fixed locale and time zone so server and client output match.

**Code layout:** domain code lives in `src/features/<domain>/` (`games`, `groups`, `account`), mirroring the API's modules. Each domain has an `api.ts` (query options and mutation functions) and a `components/` folder. `src/components/` holds only generic, domain-agnostic UI: `page-container` (breadcrumbs, title, description, actions slot), `breadcrumbs`, `sidebar`, `stat-card` and `table` (generic TanStack Table renderer with empty state). Shared components must not import from `src/features/`. Features may import from each other where the UI genuinely spans domains (e.g. `share-game-groups` uses the groups API). `src/api/` keeps the cross-cutting pieces: the HTTP client, query keys and server env. Routes stay in `src/routes/` (file-based routing).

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
