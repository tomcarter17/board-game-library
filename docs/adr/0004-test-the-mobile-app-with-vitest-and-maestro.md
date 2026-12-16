# 4. Test the mobile app with Vitest and Maestro

- **Status:** Accepted
- **Date:** 2026-12-16
- **Issue:** BGL-44

## Context

The mobile app (`apps/mobile`, Expo SDK 58) had no tests. The web app uses Vitest in browser mode for
components, Storybook for stories, and Playwright for end-to-end tests. None of these run React
Native, so the mobile app needs its own choice before we write screens. We need:

1. **Component tests:** render a screen or component and check what it shows.
2. **End-to-end tests:** drive the real app on a simulator or emulator.
3. **Stories (optional):** Storybook for the mobile component library, like the web app has.

## Decision

### Component tests: Vitest with `vitest-expo` and React Native Testing Library

- `vitest-expo` (versioned with the Expo SDK, 58.x) is a drop-in replacement for `jest-expo`, built on
  `vitest-native`. It runs the app's real React Native JavaScript and mocks only the native side.
- Each test file runs twice, once as iOS and once as Android (`vitest.config.mts`), so
  `.ios.tsx`/`.android.tsx` files and `Platform.OS` checks are covered on both.
- `vitest-expo/router` renders the real routes in `src/app` (`renderRouter`), so navigation can be
  tested without mocking Expo Router.
- Tests use the same Vitest version as the rest of the repo (the root catalog), run with
  `bun run test`, and so run in `bun turbo test` and CI.
- `src/utils/test-utils.tsx` wraps components in the app's providers, as the web app's does with
  `ChakraProvider`. Today that's just the safe area; add React Query and the theme when the app has
  them.

### End-to-end tests: Maestro

- Flows are YAML files in `apps/mobile/.maestro/`, run against the development build with
  `make mobile-e2e` (`PLATFORM=android` for Android), or opened in the Maestro Studio desktop app
  with `make mobile-e2e-studio`.
- No changes to app code or native build config. A shared subflow launches the app from a clean
  state and loads the JavaScript from the bundler, past the dev launcher.
- Flows pick the app's ID from the platform and default the bundler's address, so the same flows
  run on iOS and Android, from the CLI or Studio, without setup.
- They run locally for now. Running them in CI (e.g. EAS Workflows, which support Maestro) is a
  separate issue.

### Stories: not now

No Storybook for React Native yet. The mobile component library doesn't exist, and the web app's
Storybook can't render React Native components. Revisit with the component library issue.

## Alternatives considered

### Jest with `jest-expo`

Expo's officially supported setup, and the issue's proposal. It would mean a second test runner in
the repo, with its own config, matchers and watch mode, next to Vitest. `vitest-expo` gives the same
presets and mocks (it's modelled on `jest-expo`, including multi-platform runs) with the repo's one
runner. If `vitest-expo` stops keeping up with SDK upgrades, moving to `jest-expo` is mostly a config
change: React Native Testing Library and the tests' `describe`/`it`/`expect` stay the same.

### Vitest with a hand-made React Native setup

The option the issue described: a custom transform for Flow and our own native module mocks. More
upkeep, and the kind of thing that breaks on Expo upgrades. `vitest-expo` and `vitest-native` do
this for us.

### Detox

Tests in JavaScript, and it syncs more tightly with the app (it waits for animations and network).
But it needs native build config and more setup, and it couples tests to the build. Maestro needed
none of that, and its flows are short enough that YAML isn't a limitation yet.

## Consequences

### Positive

- One test runner across the repo, and the mobile tests run in the existing `bun turbo test` and CI.
- Component tests cover both platforms from one file.
- End-to-end flows need no app changes and run on both platforms and in Studio.

### Negative

- `vitest-expo` and `vitest-native` are community packages, each maintained by one person, not by
  Expo. An SDK upgrade may need us to wait for them, or to switch to `jest-expo` (see above).
- `vitest-native`'s `react-native-screens` mock predates the native tabs Expo Router uses, so
  `src/test-setup.mocks.tsx` stands in for them. It may need updating when those APIs change.
- Maestro flows run against a development build and a running bundler, so they're slower to set up
  than component tests and aren't in CI yet.
- On Android, the dev launcher drops a deep link that arrives while it's still starting, so the
  shared subflow waits for it first. This adds a few seconds to each Android run.
