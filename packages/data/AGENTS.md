# Shared data layer (`packages/data`)

`@board-game-library/data` is the data layer the web app (`apps/web`) and the mobile app (`apps/mobile`) share: API calls, React Query options and mutation hooks, cache invalidation, response and request types, typed errors (e.g. `UsernameTakenError`, `InvalidInviteError`), the sign-in, sign-up and username forms' rules and messages and formatting (`pluralize`, `formatPlayers`, `getLibraryStats`). Apps import everything from the package root.

**No platform code:** nothing here may depend on the DOM, React Native, a UI library or a router. The tsconfig has no DOM types, so `window` doesn't type-check. Take what differs per app as an argument: a callback for navigation (`useLeaveGroup(groupId, onLeft)`), an origin for links (`getInviteUrl(token, webOrigin)`).

**API client:** functions call `getApiClient()`, the typed Hono RPC client (`@board-game-library/api/client`) that each app passes to `setApiClient()` at startup. It's a function rather than a React context because route loaders call query functions outside React. The web app's client builds one per request on the server; the mobile app's adds the session.

**Query keys:** `QUERY_KEYS` in `src/query-keys.ts`. Each key is an array: use `QUERY_KEYS.GAMES` for a list and `[...QUERY_KEYS.GAME_DETAIL, id]` for one item, and invalidate with the same shape. Keep the invalidation rules next to each mutation, with a comment saying why.

**Dependencies:** `@tanstack/react-query` is a peer dependency, so each app has one copy and the hooks share its `QueryClient`. `@babel/runtime` is a dev dependency only so the mobile app's tests, which compile this package with Babel, can find its helpers.

**Tests:** Vitest in plain Node, next to the code as `*.test.ts`.

```bash
bun run test
bun run lint
bun run typecheck
```
