# Mobile app (`apps/mobile`)

The Board Game Library app for iOS and Android, built with Expo and Expo Router.

## Run it locally

You need the web app and the API running (see the root README; `make dev` starts both, with the web
app on `http://localhost:3000`), and Xcode with an iOS simulator or Android Studio with an emulator.
The app reaches the API through the web app's `/api` proxy, as the browser does.

The API must also trust the app's origin, or signing in fails with "Invalid origin": check that
`apps/api/.env` has `APP_ORIGINS=boardgamelibrary://`, as `.env.example` does.

1. Install dependencies from the repo root:

   ```bash
   bun install
   ```

2. Point the app at your API:

   ```bash
   cp .env.example .env.local
   ```

   `EXPO_PUBLIC_API_URL` is the web app's URL with the `/api` prefix, not the API's own URL: the API
   only answers requests that come through the web app's proxy. `localhost` works from the iOS
   simulator. The Android emulator reaches your machine at `10.0.2.2`, and a physical phone needs
   your machine's LAN address. Restart Expo after changing it: the value is baked into the bundle.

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
(each creates `.env.local` from the example if it's missing), plus `make mobile-e2e` to run the
end-to-end tests (see below), `make mobile-clean` to regenerate the native projects after changing
`app.json`, and `make mobile-doctor` to check package versions against the Expo SDK.

## Configuration

| Variable              | What it is                          |
| --------------------- | ----------------------------------- |
| `EXPO_PUBLIC_API_URL` | The web app's URL, including `/api` |

It's read and validated in `src/config.ts`; the app fails at startup if it's missing. Locally it
comes from `.env.local`. EAS builds take it from the EAS environment named by their profile in
`eas.json` (`development`, `preview` or `production`), set with
`eas env:create --environment <name> --name EXPO_PUBLIC_API_URL --value <url>`.

`EXPO_PUBLIC_*` values end up in the app bundle, so never put secrets in them.

## Checks

```bash
bun run lint
bun run typecheck
bun run test           # Component tests (Vitest), run once as iOS and once as Android
```

The component tests need [Node](https://nodejs.org) 26 (or 24.12+, or 22.22.3+) installed as well as
Bun. Without it, Bun runs Vitest itself and the tests fail with an error saying that Node has no
`module.registerHooks`.

## End-to-end tests

The flows in `.maestro/` drive the real development build in a simulator or emulator with
[Maestro](https://docs.maestro.dev). They need:

- the Maestro CLI (`curl -fsSL "https://get.maestro.mobile.dev" | bash`) and Java 17 or newer
- the development build installed on a booted iOS simulator or Android emulator (step 3 above)
- the bundler running (`make mobile`)
- the web app and the API running (`make dev`), with the app's origin in `apps/api/.env`:
  `APP_ORIGINS=boardgamelibrary://`. Each flow creates an account in your local database

Then, from the repo root:

```bash
make mobile-e2e                   # iOS simulator
make mobile-e2e PLATFORM=android  # Android emulator
```

For Android, the target forwards the emulator's port 8081 to your machine with `adb reverse`, so the
app can reach the bundler at `localhost`. Pass extra Maestro options with `ARGS`, e.g.
`ARGS="--debug-output=./maestro-debug"`. When a flow fails, Maestro saves screenshots and logs under
`~/.maestro/tests/`.

To write, run or debug flows in a UI, use the
[Maestro Studio](https://studio.maestro.dev/MaestroStudio.dmg) desktop app (the CLI's
`maestro studio` no longer includes it). With the bundler running, `make mobile-e2e-studio` gets it
ready for both platforms and opens the app. Open `apps/mobile/.maestro` as the workspace (Maestro
only finds flows at the top level of the workspace folder, so the repo root or `apps/mobile` won't
work), then pick a simulator or emulator at the top. The flows need no environment or variables
set up in Studio.
