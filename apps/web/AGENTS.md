# Frontend (`apps/web`)

**Framework:** TanStack Start (SSR, Vite). Dev server runs on `http://localhost:3000`. The API (at `API_URL`, a server-only variable) sits behind Vercel Authentication when deployed: during SSR the client calls it directly with the `API_PROTECTION_BYPASS_SECRET` bypass header, and in the browser it goes through the same-origin proxy route `src/routes/api/$.ts`. Keep `src/api/server-env.ts` server-only. API calls go through the typed Hono RPC client in `src/api/` (`@board-game-library/api/client`); request schemas come from `@board-game-library/api/schemas`.

**Routing:** TanStack Router with file-based routing in `src/routes/`. Route tree is auto-generated (`routeTree.gen.ts` — do not edit manually). Routes: `/` (game list), `/games/$gameId` (detail), `/settings`. `__root.tsx` holds the document shell, `<head>` metadata, and the sidebar + main layout.

**Data fetching:** TanStack React Query with Ky HTTP client (`src/api/client.ts`). Query keys in `src/api/query-keys.ts`, query/mutation functions in `src/api/games.ts`. Route loaders use `ensureQueryData()` for SSR-ready prefetching. Query keys are built as `[QUERY_KEYS.GAMES]`, so invalidate with that same shape (`queryKey: [QUERY_KEYS.GAMES]`), not `QUERY_KEYS.GAMES` on its own.

**Forms:** TanStack React Form with inline field validators (see `components/create-game-modal`).

**UI:** Chakra UI v3 (Emotion under the hood), with icons from `@mui/icons-material`.

- Theme in `src/theme.ts`: a custom `brand` palette (felt green) with semantic tokens, so `colorPalette="brand"` works on any component. Use semantic tokens (`bg`, `bg.subtle`, `fg`, `fg.muted`, `border`, `brand.fg`, …) rather than raw colours.
- Font: Inter, loaded from Google Fonts in `__root.tsx`.
- MUI icons size from their parent via `fontSize="inherit"`. Icon-only buttons need an `aria-label`.
- Layout is responsive: the sidebar becomes a top bar below the `md` breakpoint.
- Avoid nesting interactive elements (e.g. a `Button` inside `Dialog.Trigger`); use `asChild` instead, or SSR hydration fails.
- Format dates with a fixed locale and time zone so server and client output match.

**Components:** one folder per component in `src/components/`, with an `index.ts` re-export, a Storybook story, and tests where relevant. Shared pieces: `page-container` (breadcrumbs, title, description, actions slot), `stat-card`, `table` (generic TanStack Table renderer with empty state).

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
