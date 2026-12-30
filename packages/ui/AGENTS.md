# Shared UI library (`packages/ui`)

`@board-game-library/ui` is the one UI library for the web app (`apps/web`) and the mobile app (`apps/mobile`): the theme, the components and the screen content they share. See docs/adr/0006.

**Theme:** `src/theme.css` is the only place colours are defined, as Tailwind CSS variables with a light and a dark value. Every variable needs both. Use the classes they create (`bg-card`, `text-muted-foreground`, `border-border`), not raw colours. Each app's `src/styles.css` imports it by relative path, because Uniwind can't compile it by package name. For a colour in JavaScript, use Uniwind's `useCSSVariable("--color-primary")`.

**Components:** written for React Native (`View`, `Text`, `Pressable` with `className`), never DOM elements. Uniwind styles them on every platform, and react-native-web renders them on the web, on the server too. `src/components/` has generic ones, based on React Native Reusables' Uniwind versions (`packages/registry/src/uniwind/components/ui` in its repo). `src/games/` has the content of the game list and a game's page, and the create and delete game dialogs, `src/groups/` the content of the groups pages and their dialogs, `src/account/` the sign-in, sign-up and username forms and their card, and the delete account dialog, and `src/status/` the not-found and error messages. Use `TextField` for inputs, with its label and error, inside a `Form`, which is a real form element on the web. Build lists from `ListCard` and `ListRow` (its `link` makes the whole row pressable, for the mobile app), a titled part of a screen from `Section`, and what shows when there's nothing to list from `EmptyState`. Use `SwitchField` for a setting that changes straight away. Wrap all other text in this package's `Text`, and put web-only classes in `Platform.select({ web: "…" })`.

**Dialogs:** `Dialog` has a version for each platform: `dialog.web.tsx` is built on Radix, and `dialog.tsx`, for iOS and Android, on React Native's `Modal`. Give both the same props. Its content is mounted each time it opens, so keep state that should start afresh in there. To ask for confirmation, use `ConfirmDialog`, which also shows progress and errors. The apps own the button that opens a dialog. After changing `dialog.tsx`, open a dialog twice on an iPhone with VoiceOver or the Accessibility Inspector: a background on the modal's content can hide it the second time.

**What differs per app is passed in:** icons, links and actions (see `GameLibrary`). Don't import a router or an icon library here. Data types and formatting come from `@board-game-library/data`.

**Tests** live in the apps, because each renders the components its own way: `apps/web` in a browser with real styles, `apps/mobile` as iOS and Android without styles.

```bash
bun run lint
bun run typecheck
```
