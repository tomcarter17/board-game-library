# Mobile app (`apps/mobile`)

**Framework:** Expo (SDK 58) with Expo Router. Typed routes and the React Compiler are on (`app.json`). The app runs as a development build (`expo-dev-client`), not in Expo Go. See README.md for running it.

**Routing:** file-based, in `src/app/`. `_layout.tsx` is a stack that switches between two groups with `Stack.Protected`:

- `(tabs)/`: the signed-in app. Native tabs (`expo-router/native-tabs`) matching the web app's sidebar: Games (`(games)/`, at `/`), Groups (`groups/`) and Settings (`settings/`). Each tab is a folder with its own `Stack`, so put detail screens inside it (e.g. `(games)/games/[gameId].tsx`, `groups/[groupId].tsx`). Tab icons use SF Symbols on iOS (`sf`) and Material Symbols on Android (`md`).
- `(auth)/`: screens for signed-out users (sign-in, sign-up).
- `welcome.tsx`: where signed-in users without a username choose one, before they can reach the tabs.

**Session:** `_layout.tsx` picks the group from `authClient.useSession()`, and from `useHasUsername()` once signed in, so signing in, signing out and choosing a username need no navigation. `useHasUsername()` remembers on the device that a user has a username, so the app opens without waiting for the API. The splash screen stays up until the first checks finish. After that, don't treat `isPending` as "unknown": it's true again on every check while signed out, such as while signing in. When the session ends, for whatever reason, `_layout.tsx` clears the React Query cache. A 401 from any query or mutation checks the session again (`src/api/query-client.ts`), so screens don't handle being signed out. Better Auth saves the session, so the app opens signed in even offline.

**Config:** read environment variables only in `src/config.ts`, validated with zod. Expo inlines `EXPO_PUBLIC_*` variables at build time, and only when read by full name (`process.env.EXPO_PUBLIC_API_URL`). They end up in the app bundle, so no secrets.

**API and auth:** the app reaches the API through the web app's `/api` proxy, as the browser does (docs/adr/0005), so `EXPO_PUBLIC_API_URL` is the web app's URL. `src/auth/client.ts` has the Better Auth client (`authClient`), with Better Auth's Expo plugin, which keeps the session cookie in secure storage. Every request must send `Origin: boardgamelibrary://` (`APP_ORIGIN`), or the API rejects requests that change state; `authClient` adds it itself. For the API's own routes, send `getApiHeaders()` (the cookie and the origin) and pass `credentials: "omit"`, so the platform's own cookie store never sends a stale session.

**Data:** queries, mutations, cache invalidation, response types, typed errors and formatting come from `@board-game-library/data` (`packages/data`), shared with the web app. Don't copy the web app's logic: add anything missing to the package. `src/api/query-client.ts` is the app's `QueryClient`. `src/api/client.ts` is the Hono RPC client the package uses, with `getApiHeaders()` and `credentials: "omit"`. `_layout.tsx` passes it to `setApiClient()` before anything loads data. Hooks that navigate take a callback, so pass Expo Router's navigation in. Pass the web app's origin to `getInviteUrl()`.

**UI:** components and the theme come from `@board-game-library/ui` (`packages/ui`, docs/adr/0006), shared with the web app and styled with Tailwind classes by Uniwind. `metro.config.js` sets Uniwind up, and `src/styles.css` is the CSS entry. `useNavigationTheme()` gives the headers the theme's colours, and the tab layout sets the tab bar's. Icons are `src/components/icon.tsx`: `expo-symbols`, with a class for the colour. Forms use TanStack Form, with their rules and messages in the data package. The sign-in, sign-up and username forms are in the shared library, and `auth-screen.tsx` lays them out. `ThemedText`, `ThemedView` and `src/constants/theme.ts` are left from before, for the placeholder screens only: don't use them in new code.

**Loading data:** `src/components/load-screens.tsx` has what a screen shows while its data loads, and when it can't be loaded. If a refresh fails, keep showing the data from before, with an `Alert` above it (see `(tabs)/(games)/index.tsx`).

**Not-found and error screens:** `src/components/status-screen.tsx` lays out the messages shared with the web app. `+not-found.tsx` shows one for links that lead nowhere. `_layout.tsx` puts the other around every screen, so a screen that crashes, or whose `useSuspenseQuery` fails, shows it and keeps the tab bar. Never show the error itself.

**Privacy policy and terms:** `src/components/legal-links.tsx` opens the web app's `/privacy` and `/terms` in a browser inside the app, from sign-up and Settings. The wording lives only in the web app (`apps/web/src/features/legal/`), and must cover what the mobile app collects too. What the sign-up form says people agree to is in the shared `AuthForm`.

**Code layout:** `src/api/` for the API client, `src/auth/` for the auth client, `src/components/` for shared components, `src/hooks/` for hooks, `src/constants/` for constants. The `@/` import alias points at `src/`.

## Testing

**Component tests:** Vitest with `vitest-expo`, which runs the app's real React Native JavaScript and mocks only the native side, and React Native Testing Library. Each test file runs twice, once as iOS and once as Android, so platform-specific files (`.ios.tsx`, `.android.tsx`) and `Platform.OS` checks are covered on both. Put tests next to the code as `*.test.tsx`.

- Import `render`, `screen` and `userEvent` from `src/utils/test-utils.tsx`, not from `@testing-library/react-native` directly: it wraps components in `SafeAreaProvider` with fixed insets. Query by accessible role and text.
- To test routing, use `renderRouter("./src/app", { initialUrl })` from `vitest-expo/router`, which renders the real routes (see `src/navigation.test.tsx`).
- Class names have no effect in component tests: Metro compiles the styles, and tests don't use Metro. Check looks on a device.
- Every test gets a fake API in place of `fetch` (`src/utils/fake-api.ts`), and secure storage kept in memory. Set `fakeApi.isSignedIn` to start signed in.
- `vitest.config.mts` points React Query at one file, or shared mutations can't find the app's `QueryClient`. A package that keeps state or a React context, and that both the app and a shared package import, may need the same.
- Import `authClient` or `queryClient` at the top of a test that uses `renderRouter`, not later with `import()`, or the test gets a different copy from the app's.
- Mocks every test needs go in `src/test-setup.mocks.tsx`. It stands in for the native tabs from `react-native-screens`, because the preset's mock predates them.

**End-to-end flows:** Maestro, in `.maestro/`. Each top-level `*.yaml` file is a flow. Shared steps go in `.maestro/subflows/`, tagged `subflow` so they don't run on their own. Start each flow with `- runFlow: subflows/open-app.yaml`, which launches the development build from a clean state, loads it from the bundler past the dev launcher, and waits for sign-in. Then `subflows/sign-up.yaml` creates a new account, signs in and chooses a username. After signing in any other way, run `subflows/signed-in.yaml`, which also dismisses iOS's offer to save the password. The app's ID differs between iOS and Android, so copy the `appId:` line from `tabs.yaml`, which picks it from `maestro.platform`. Flows don't depend on variables passed in (`METRO_URL` defaults to localhost), so they also run from Maestro Studio without setup. Find elements by their visible text, which is the same on both platforms.

## Common Commands

```bash
bunx expo run:ios        # Build and install the development build (also run:android)
bun run start            # Start the bundler for an installed development build
bun run test             # Component tests, as iOS and Android
bun run test:watch       # Component tests in watch mode
bun run lint
bun run typecheck
make mobile-e2e          # From the repo root: Maestro flows on iOS (PLATFORM=android for Android)
make mobile-e2e-studio   # From the repo root: open the flows in the Maestro Studio app
```
