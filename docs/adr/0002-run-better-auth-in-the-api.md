# 2. Run Better Auth in the API instead of Neon Auth

- **Status:** Accepted. The "API tokens" part is superseded by
  [ADR 3](0003-authenticate-api-requests-with-the-session.md): the API now checks the session, and
  the browser reaches the API only through the web app.
- **Date:** 2026-12-13
- **Supersedes:** the authentication part of [ADR 1](0001-use-neon-for-database-and-auth.md). Neon
  is still the database.

## Context

ADR 1 chose Neon Auth, Neon's managed Better Auth, for sign-up and sign-in. Its "If these limits
start to hurt" section listed two next steps: running end-to-end tests against a Postgres container
in CI (option 2), and moving to self-hosted Better Auth (option 3).

We want option 2, so that CI no longer needs a Neon API key that can also change or delete the
production branch. But option 2 doesn't work on its own. Neon Auth is a hosted service tied to a
Neon branch, and it can't run against our own Postgres. Tests on a plain Postgres database would
still need a Neon branch for sign-in, and so would still need the key. Option 3 has to come first.

There were also the other Neon Auth costs from ADR 1:

- It rate-limits sign-ups, so parallel end-to-end tests got 429 errors.
- It can't be turned back on for a branch once it's been turned off, so the Terraform resource had
  `prevent_destroy` set.
- Neon doesn't document the JWT `iss` and `aud` values, so the API couldn't check them.

## Decision

Run **Better Auth** in the API (`apps/api/src/auth/`), with its tables in our own database and
migrations.

- **Tables:** `users`, `sessions`, `accounts`, `verifications`, `jwks` and `rate_limits`, defined in
  `apps/api/src/auth/models.ts` and created by migration 0007. `games.user_id` and
  `profiles.user_id` are now foreign keys to `users.id`, so deleting a user deletes their data.
- **Sign-in:** email and password, with no email verification, the same as before.
- **Cookies stay on the web app's domain.** The browser calls the web app's `/api/auth/*`, which
  forwards to the API's `/api/auth/*`, as it used to forward to Neon Auth. The API only answers
  auth requests that carry `AUTH_PROXY_SECRET`, which the proxy adds. Since direct callers can't
  reach those routes, the API can trust the browser IP address the proxy passes on, which rate
  limiting relies on.
- **API tokens:** the web app swaps the session for a 15-minute JWT (`/api/auth/token`, from Better
  Auth's `jwt` plugin), as before. The API checks the signature against the keys in `jwks`, and now
  also checks the issuer and audience (the web app's origin).
- **Rate limiting:** Better Auth's limiter, stored in the database because an in-memory one does
  nothing on serverless functions. It's on only in production.
- **Moving users:** migration 0007 copies users and their accounts from `neon_auth`, keeping their
  IDs. Neon Auth's password hashes are in Better Auth's own scrypt format, so passwords carry over.
  We checked this on a copy of production before switching. Sessions don't carry over, so everyone
  signs in once more.
- **Neon Auth was left on but unused at first,** so we could go back: Terraform stopped managing it
  rather than destroying it. It was switched off, and its `neon_auth` schema removed, on 2026-12-13
  once sign-in on Better Auth had been confirmed in production. Going back to Neon Auth is no longer
  possible, because Neon can't turn it on again for a branch once it's been turned off.

## Alternatives considered

### Keep Neon Auth, and use a Postgres container only for app data in CI

CI would still create a Neon branch for sign-in on every run. It would keep the Neon key, its
access to production, and the sign-up rate limits, so it doesn't meet the goal.

### Keep Neon Auth in production, and fake it in CI

Run a small Better Auth server in CI that mimics Neon Auth. Tests would no longer check the sign-in
that production actually uses, and we'd depend on `@neon/auth` working against a plain Better Auth
server, which Neon doesn't promise.

### Run Better Auth in the web app instead of the API

The web app could then skip the proxy. But it would need its own database connection and migration
step, and the API would have to fetch signing keys from the web app over HTTP. The API already owns
the database.

## Consequences

### Positive

- Any fresh Postgres database has everything the app needs, so end-to-end tests can run against a
  Postgres container with no Neon access. Done in BGL-23 (2026-12-13): CI's e2e job runs on a
  Postgres service container, each run in its own new database, and CI's Neon API key is deleted.
- No more Neon Auth sign-up rate limits or `prevent_destroy` lock-in.
- The API checks the token issuer and audience.
- Users are in our own tables, with real foreign keys from app data.

### Negative

- More code to own: auth configuration, the proxy, and the schema. When upgrading Better Auth or
  adding a plugin, compare its schema (`getAuthTables` in `better-auth/db`) with
  `apps/api/src/auth/models.ts` and generate a migration for anything new.
- More secrets: `AUTH_SECRET` (API) and `AUTH_PROXY_SECRET` (API and web app), both managed in
  Terraform. Changing `AUTH_SECRET` signs everyone out and makes the stored signing keys unusable.
- Every SSR request that needs the session makes one more hop, from the web app to the API.
- No email sending yet, so no password reset. Neon Auth didn't offer it here either.
