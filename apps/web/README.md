# Web app (`apps/web`)

The Board Game Library website, built with TanStack Start (server-rendered React) and Vite. The mobile app also reaches the API through this app's `/api` proxy.

For how the code is organised and the conventions to follow, see [AGENTS.md](AGENTS.md).

## Run it locally

Follow [First-time setup](../../README.md#first-time-setup) in the root README, then run this from the repo root:

```sh
make dev    # the database, the API and this app, on http://localhost:3000
```

To start only this app, run `bun dev` here. Its pages need the API running too.

## Configuration

Set these in `.env`, copied from `.env.example`. Only the server reads them, and they never reach the browser.

| Variable       | What it is                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------- |
| `API_URL`      | The API's URL, including `/api`                                                               |
| `PROXY_SECRET` | 32 or more random characters, the same as in `apps/api/.env`. The API won't answer without it |

They're validated in `src/api/server-env.ts`.

## Checks

```sh
bun run lint
bun run typecheck
bun run test       # component tests, in headless Chromium
bun run test:ui    # the same, with the Vitest UI
```

The component tests need Node and Playwright's Chromium: see [Prerequisites](../../README.md#prerequisites). The end-to-end tests are in [apps/e2e](../e2e/README.md).

## Storybook

```sh
bun run storybook    # http://localhost:6006
```

## Production build

```sh
bun run build
bun .output/server/index.mjs
```

Pushes to `main` are deployed to Vercel by `.github/workflows/deploy.yml`, once the checks pass.
