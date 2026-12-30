# board-game-library

Run `make` to list shortcuts for common tasks: dev servers, checks, database migrations and Terraform.

## Prerequisites

To run and test the web app and API:

- [Bun](https://bun.sh) 1.4.5 or newer: the package manager, and the runtime for the API and scripts
- [Node](https://nodejs.org) 26 (or 24.12+, or 22.22.3+): runs the tests. Bun alone isn't enough
- [Docker](https://docs.docker.com/get-started/get-docker/) with Compose: runs the local Postgres database
- Playwright's Chromium, for the web app's component tests and the end-to-end tests. Install it after `bun install`, and again after Playwright upgrades:

  ```sh
  cd apps/e2e && bunx playwright install chromium
  ```

Only for some work:

- **Mobile app:** Xcode with an iOS simulator, or Android Studio with an emulator. The end-to-end flows also need Maestro and Java 17 or newer. See [apps/mobile/README.md](apps/mobile/README.md).
- **Infrastructure:** [Terraform](https://developer.hashicorp.com/terraform/install) 1.17.3 (exactly this version), the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html), and optionally the [GitHub CLI](https://cli.github.com) and [1Password CLI](https://developer.1password.com/docs/cli/get-started/) for credentials, as described below.

## First-time setup

1. Install dependencies:

   ```sh
   bun install
   ```

2. Create the environment files:

   ```sh
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

3. Fill in the empty values:
   - `PROXY_SECRET`, in both files: any random string of 32 or more characters, e.g. from `openssl rand -base64 32`. It must be the same in both.
   - `AUTH_SECRET`, in `apps/api/.env`: another random string of 32 or more characters.
   - The `POSTGRES_*` values, in `apps/api/.env`: set `POSTGRES_HOST=localhost` and `POSTGRES_PORT=5432`. Choose any database name, user and password: the local database is created with them the first time it starts.

   The BoardGameGeek and GameUPC settings are optional. The comments in `apps/api/.env.example` say what they're for.

4. Start the local database and create its tables. Run this again whenever there are new migrations:

   ```sh
   make db-migrate
   ```

5. Start the API and the web app, then open http://localhost:3000 and sign up:

   ```sh
   make dev
   ```

For more about each app, see the READMEs for the [web app](apps/web/README.md), the [mobile app](apps/mobile/README.md) and the [end-to-end tests](apps/e2e/README.md).

## Infrastructure credentials

`make tf-init`, `tf-plan`, `tf-apply` and `tf-output` need credentials for the providers in `infra/`:

- **AWS** (state backend): sign in with IAM Identity Center, e.g. `aws sso login --profile sso-admin` with `AWS_PROFILE=sso-admin`.
- **GitHub**: `GITHUB_TOKEN`, or the `gh` CLI's token when it isn't set.
- **Netlify, Neon and Vercel**: `NETLIFY_API_TOKEN`, `NEON_API_KEY` and `VERCEL_API_TOKEN`.

Keep the tokens in 1Password and list their [secret references](https://developer.1password.com/docs/cli/secret-references/) in a gitignored `.env` at the repository root:

```sh
NETLIFY_API_TOKEN=op://Personal/Netlify/credential
```

When `.env` exists, the Makefile runs Terraform through `op run --env-file=.env`, which resolves the references for that command only. Tokens that aren't listed there are read from your shell environment.
