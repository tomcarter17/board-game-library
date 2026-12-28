# 6. Share one UI library between the web and mobile apps

- **Status:** Accepted
- **Date:** 2026-12-26
- **Issue:** BGL-64

## Context

The mobile app will mostly match the web app screen for screen. The web app's components are built on
Chakra UI, which only runs in a browser, so every screen would be built twice, with two themes and two
sets of components to keep in step.

This was a trial of one alternative: components written for React Native, styled with Tailwind classes
by [Uniwind](https://docs.uniwind.dev), and rendered on the web by react-native-web. The main unknown
was whether that works with the web app's server-side rendering.

## Decision

Adopt it. `packages/ui` (`@board-game-library/ui`) is the one UI library for both apps, and holds:

- **The theme**, in `src/theme.css`: the brand palette and the light and dark colours, as Tailwind CSS
  variables. Both apps import this file. There's no separate package of design tokens: code that needs
  a colour in JavaScript, like the mobile app's navigation bars, reads it from the theme with
  `useCSSVariable`.
- **Components**, copied from [React Native Reusables](https://reactnativereusables.com) (`Text`,
  `Button`, `Card`, `Badge`) and ours to change.
- **Screen content** the apps share. `GameLibrary` is the whole game list. Each app passes in what
  differs: its icons, its router's link and its row actions.

The web app moved over a screen at a time, in BGL-65. Chakra UI went when the last one had moved, in
BGL-71.

## What worked

- **Server-side rendering.** The server's HTML is fully styled, in light and dark mode, with no
  hydration errors. An end-to-end test (`apps/e2e/tests/shared-ui.spec.ts`) compares the layout and
  colours before and after the app's JavaScript runs. It took three things:
  - react-native-web adds its base styles from JavaScript, so `NativeStyles` puts them in the server's
    `<head>`.
  - A one-line inline script set the light or dark class before the first paint, while Chakra UI's dark
    mode needed it. The shared theme doesn't, so it went with Chakra UI.
  - We don't use `vite-plugin-rnw`, which Uniwind's docs suggest. It replaces `global` with `window`,
    which doesn't exist on the server. `apps/web/vite/shared-ui.ts` has the parts we need.
- **Chakra UI and Tailwind on the same page**, once `apps/web/src/styles.css` sets the order of their
  CSS layers. That let the web app move over gradually.
- **Tests and Storybook.** Vitest browser mode, `vitest-expo` and Storybook all render the shared
  components.
  - **iOS and Android.** The same game list renders on both (checked on an iPhone 17 Pro simulator and a
    Pixel 10 Pro XL emulator, with sample data because the app has no sign-in yet), and follows the system
    setting between light and dark while it's open. Uniwind has no native code, so it needed no change to
    the native builds.

## What didn't

- **Uniwind can't import the theme by package name.** It compiles such a file on its own, without the
  light and dark variants, and fails. The apps import it by relative path.
- **`rn-primitives` packages are published with JSX in them**, so the web app's Vite config compiles
  them.
- **react-native-web stays on 0.21.** Uniwind imports one of its internal files by a path that 0.22's
  `exports` don't appear to allow. We didn't run it against 0.22.
- **React must be the same version in every package.** The apps were a patch apart, which gave the
  mobile app and `packages/data` separate copies of React Query. React is now in the root catalog, at
  the version the Expo SDK expects, so the web app can't upgrade React ahead of Expo.
- **React Native Reusables' `Text` lost its variant's colour inside a card or button.** Fixed in our
  copy.
- **Mobile component tests don't apply class names**, because Metro isn't there to compile them. They
  check content and behaviour, not looks.
- **Icons aren't shared.** The apps pass in their own.

## Cost

### Bundle size

The web app's browser JavaScript, all routes, gzipped:

|                                 | JavaScript | CSS  |
| ------------------------------- | ---------- | ---- |
| Before                          | 344 KB     | —    |
| With both libraries (the trial) | 400 KB     | 5 KB |
| Without Chakra UI (BGL-71)      | 312 KB     | 8 KB |
| Without Emotion (BGL-72)        | 285 KB     | 8 KB |

By package, before gzip, Chakra UI and what it depends on are 383 KB, and the shared library's
dependencies are 146 KB. So the web app carried more until Chakra UI was gone, and is now smaller than it
was before.

Emotion stayed a little longer than Chakra UI, because the web app's icons (`@mui/icons-material`) used it
too. They're now from Lucide, which only needs React.

### Moving the web app over

39 files used Chakra UI, not counting tests and stories. Most of it was layout, text, buttons and cards,
which mapped directly. The rest needed new shared components:

- **Dialogs** are the largest part: every create, rename, delete and invite flow uses one. (Moved in
  BGL-66, on Radix for the web and React Native's `Modal` for iOS and Android.)
- **Forms:** text fields with labels and errors, number inputs and switches.
- **Alerts, avatars, empty states** and copy to clipboard.
- **The table** becomes rows, as in the trial. (Moved in BGL-67.) It loses column headings, and any future sorting by
  column would need designing.

### A visible change

The web app now follows the system's dark mode. Until now it was always light: Chakra UI's dark colours
were defined but nothing turned them on.

## Alternatives considered

- **Separate component sets with shared tokens** (the original plan for BGL-47 and BGL-48). No migration,
  but every screen is built twice.
- **Tamagui.** The most complete kit, but a much smaller community. Still the fallback.
- **NativeWind.** Version 5, which supports Tailwind 4, is still a release candidate.
- **gluestack-ui.** Version 5 has dropped web support for now.
- **One Expo Router app for the web too.** Means rewriting the web app and its `/api` proxy (ADRs 3
  and 5).

## Consequences

- A new screen's content is written once, in `packages/ui`, and each app adds navigation around it.
- Shared components use React Native's elements, so web-only features such as real tables need care, and
  accessibility needs checking on the web as well as on devices.
- Both apps depend on Uniwind. The class names are plain Tailwind, so NativeWind could replace it if we
  ever had to.
- BGL-47 is covered by the theme here. BGL-48 becomes adding components to `packages/ui`.
