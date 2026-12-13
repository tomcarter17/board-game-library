# End-to-end tests

Playwright tests that sign up real users and click through the web app, against the real API and a real Postgres database.

```sh
make e2e                                     # all tests, starting the local database first
bun run e2e                                  # the same, if the database is already up; works here or from the repo root
bun run e2e tests/groups.spec.ts --headed    # extra arguments go to `playwright test`
bun run report                               # open the last HTML report (from apps/e2e)
```

Each run:

1. Creates a new, empty database, `e2e_run_<id>`, on a Postgres server, and runs every migration from scratch. Your dev database on the same server isn't touched, and runs can overlap.
2. Builds the web app and serves it on port 3100, with the API on port 8100. These aren't the dev servers' ports, so the tests never use a dev server by mistake. It also means only one run at a time on a machine.
3. Runs Playwright, then drops the database, even if tests fail or you press Ctrl+C.

The Postgres server is:

- **Locally:** the Docker database from `apps/api/compose.yaml`, using the connection details in `apps/api/.env`. `make e2e` starts it.
- **In CI:** a Postgres service container in the `e2e` job (`.github/workflows/quality.yml`), passed in as `E2E_POSTGRES_URL`. CI needs no access to Neon or production.

Set `E2E_POSTGRES_URL` (e.g. `postgres://user:password@localhost:5432/postgres`) to use another server. Its user must be allowed to create databases. See `scripts/test-database.ts`.

Users, sessions and the API's signing keys live in the same database (Better Auth, see ADR 0002), so each run signs up its own users. Rate limiting is off, because the API only turns it on in production.

## Writing tests

Tests run in parallel and in any order, so each test has its own users. Don't rely on data from another test.

Most users come from a pool, which saves each test going through the sign-up and username screens:

- A `setup` project (`tests/user-pool.setup.ts`) signs up every user in `POOL_USERS` (`tests/user-pool.ts`) before the tests start. It saves each user's signed-in browser state to `playwright/.auth/`.
- Tests import `test` and `expect` from `tests/user-pool.ts` and call `signedInAs("someKey")`. This gives a page that's already signed in, on the user's games page.
- Give every test its own keys. Add new keys to `POOL_USERS`, and never use the same key in two tests.
- A retried test signs up fresh users instead, because the pool users still hold whatever the failed attempt left behind.

Only tests about signing up itself should sign up for real, with `newUser()`, `signUp()` or `signUpNewUser()` from `tests/helpers.ts`.
