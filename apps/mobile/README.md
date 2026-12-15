# Mobile app (`apps/mobile`)

The Board Game Library app for iOS and Android, built with Expo and Expo Router.

## Run it locally

You need the API running (see the root README; `make dev` starts it on `http://localhost:8000`), and
Xcode with an iOS simulator or Android Studio with an emulator.

1. Install dependencies from the repo root:

   ```bash
   bun install
   ```

2. Point the app at your API:

   ```bash
   cp .env.example .env.local
   ```

   `EXPO_PUBLIC_API_URL` must include the `/api` prefix. `localhost` works from the iOS simulator.
   The Android emulator reaches your machine at `10.0.2.2`, and a physical phone needs your
   machine's LAN address. Restart Expo after changing it: the value is baked into the bundle.

3. Build and install the development build, the first time and after native dependencies change:

   ```bash
   bunx expo run:ios      # or: bunx expo run:android
   ```

   This generates the `ios/` and `android/` folders, which aren't committed.

4. After that, start the bundler and open the installed app:

   ```bash
   bun run start          # press i for iOS, a for Android
   ```

The root Makefile has shortcuts for these: `make mobile-ios`, `make mobile-android` and `make mobile`
(each creates `.env.local` from the example if it's missing), plus `make mobile-clean` to regenerate
the native projects after changing `app.json`, and `make mobile-doctor` to check package versions
against the Expo SDK.

## Configuration

| Variable              | What it is                            |
| --------------------- | ------------------------------------- |
| `EXPO_PUBLIC_API_URL` | Base URL of the API, including `/api` |

It's read and validated in `src/config.ts`; the app fails at startup if it's missing. Locally it
comes from `.env.local`. EAS builds take it from the EAS environment named by their profile in
`eas.json` (`development`, `preview` or `production`), set with
`eas env:create --environment <name> --name EXPO_PUBLIC_API_URL --value <url>`.

`EXPO_PUBLIC_*` values end up in the app bundle, so never put secrets in them.

## Checks

```bash
bun run lint
bun run typecheck
```
