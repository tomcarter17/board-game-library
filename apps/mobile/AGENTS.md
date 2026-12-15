# Mobile app (`apps/mobile`)

**Framework:** Expo (SDK 58) with Expo Router. Typed routes and the React Compiler are on (`app.json`). The app runs as a development build (`expo-dev-client`), not in Expo Go. See README.md for running it.

**Routing:** file-based, in `src/app/`. `_layout.tsx` is a stack that switches between two groups with `Stack.Protected`:

- `(tabs)/`: the signed-in app. Native tabs (`expo-router/unstable-native-tabs`) matching the web app's sidebar: Games (`(games)/`, at `/`), Groups (`groups/`) and Settings (`settings/`). Each tab is a folder with its own `Stack`, so put detail screens inside it (e.g. `(games)/games/[gameId].tsx`, `groups/[groupId].tsx`). Tab icons use SF Symbols on iOS (`sf`) and Material Symbols on Android (`md`).
- `(auth)/`: screens for signed-out users (sign-in, sign-up, username).

Sign-in doesn't exist yet, so `isSignedIn` in `_layout.tsx` is hard-coded to `true`.

**Config:** read environment variables only in `src/config.ts`, validated with zod. Expo inlines `EXPO_PUBLIC_*` variables at build time, and only when read by full name (`process.env.EXPO_PUBLIC_API_URL`). They end up in the app bundle, so no secrets.

**UI:** temporary until the component library and design tokens issues land. `src/constants/theme.ts` has light and dark colours (`tint` is the brand green), `useTheme()` returns the current set, and `ThemedText`/`ThemedView` apply them. `PlaceholderScreen` stands in for screens not built yet.

**Code layout:** `src/components/` for shared components, `src/hooks/` for hooks, `src/constants/` for constants. The `@/` import alias points at `src/`.

## Common Commands

```bash
bunx expo run:ios        # Build and install the development build (also run:android)
bun run start            # Start the bundler for an installed development build
bun run lint
bun run typecheck
```
