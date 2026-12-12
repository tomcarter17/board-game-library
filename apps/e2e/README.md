# End-to-end tests

Playwright tests that sign up real users and click through the web app, against the real API, database and Neon Auth.

```sh
bun run e2e                                  # all tests; works here or from the repo root
bun run e2e tests/groups.spec.ts --headed    # extra arguments go to `playwright test`
bun run report                               # open the last HTML report (from apps/e2e)
```

Each run:

1. Creates a temporary, schema-only Neon branch with its own Neon Auth. It expires after an hour in case cleanup never runs.
2. Resets the app schema and runs every migration from scratch.
3. Builds the web app and serves it on port 3100, with the API on port 8100. These aren't the dev servers' ports, so the tests never use a dev server pointed at production.
4. Runs Playwright, then deletes the branch, even if tests fail or you press Ctrl+C.

Locally, `neonctl` uses your own Neon login. In CI it uses the `NEON_API_KEY` secret, which is limited to this Neon project.

## Why schema-only

A full branch copies production's users and Neon Auth signing keys, so tokens issued on it would be accepted by the production API. A schema-only branch starts with no users and gets new keys of its own. See BGL-21.

## Writing tests

Every test creates its own users with `newUser()` or `signUpNewUser()` from `tests/helpers.ts`, so tests can run in parallel and in any order. Don't rely on data from another test.
