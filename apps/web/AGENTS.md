# Frontend (`apps/web`)

**Routing:** TanStack Router with file-based routing in `src/routes/`. Route tree is auto-generated (`routeTree.gen.ts` — do not edit manually). Routes: `/` (game list), `/games/$gameId` (detail), `/settings`.

**Data fetching:** TanStack React Query with Ky HTTP client. Query keys in `src/api/query-keys.ts`, query/mutation functions in `src/api/games.ts`. Route loaders use `ensureQueryData()` for SSR-ready prefetching.

**Forms:** TanStack React Form with Zod validation.

**UI:** Joy UI (MUI) components with Emotion CSS-in-JS. Theme in `src/theme.ts`. Font: Inter via Fontsource.

**State:** React Query for server state, React `useState` for local UI state. No Redux/Zustand.

## Common Commands

```bash
bun dev # Web dev server
```
