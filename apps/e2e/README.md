# End-to-end tests

Playwright tests that sign up real users and click through the web app, against the real API, database and Neon Auth.

```sh
bun run e2e                                  # all tests; works here or from the repo root
bun run e2e tests/groups.spec.ts --headed    # extra arguments go to `playwright test`
bun run report                               # open the last HTML report (from apps/e2e)
```

Each run:

1. Creates a temporary Neon branch, `e2e-run-<id>`, from the `e2e-base` branch. It gets its own Neon Auth and expires after an hour in case cleanup never runs.
2. Resets the app schema and runs every migration from scratch.
3. Builds the web app and serves it on port 3100, with the API on port 8100. These aren't the dev servers' ports, so the tests never use a dev server pointed at production. It also means only one run at a time on a machine.
4. Runs Playwright, then deletes the branch, even if tests fail or you press Ctrl+C.

Locally, `neonctl` uses your own Neon login. In CI it uses the `NEON_API_KEY` secret, which is limited to this Neon project.

## The `e2e-base` branch

Every run's branch is made from `e2e-base`, which the first run creates if it's missing. Keep it: deleting it only means the next run recreates it.

- **It's schema-only.** A branch copied from production would carry production's users and Neon Auth signing keys, and tokens issued on it would be accepted by the production API. `e2e-base` has no users and keys of its own.
- **It has Neon Auth turned on,** so each run's branch gets its own auth endpoint without another setup step.
- **Runs can overlap.** Schema-only branches are root branches, and the Free plan allows 3 per project, production included. Runs' branches are children of `e2e-base`, so they don't count towards that limit.

See BGL-21.

## Writing tests

Tests run in parallel and in any order, so each test has its own users. Don't rely on data from another test.

Neon Auth rate-limits sign-ups, and signing everyone up in parallel led to 429s. So most users come from a pool instead:

- A `setup` project (`tests/user-pool.setup.ts`) signs up every user in `POOL_USERS` (`tests/user-pool.ts`) one at a time before the tests start. It saves each user's signed-in browser state to `playwright/.auth/`.
- Tests import `test` and `expect` from `tests/user-pool.ts` and call `signedInAs("someKey")`. This gives a page that's already signed in, on the user's games page.
- Give every test its own keys. Add new keys to `POOL_USERS`, and never use the same key in two tests.
- A retried test signs up fresh users instead, because the pool users still hold whatever the failed attempt left behind.

Only tests about signing up itself should sign up for real, with `newUser()`, `signUp()` or `signUpNewUser()` from `tests/helpers.ts`. If a sign-up gets a 429 anyway, `signUp()` waits 10 seconds and tries again, up to 3 attempts.
