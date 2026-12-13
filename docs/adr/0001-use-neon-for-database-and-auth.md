# 1. Use Neon for the database and authentication

- **Status:** Accepted. The authentication part is superseded by
  [ADR 2](0002-run-better-auth-in-the-api.md): auth now runs in the API with Better Auth. End-to-end
  tests no longer use Neon branches: they run against a Postgres container in CI (BGL-23).
- **Date:** 2026-12-13 (written after the fact; Neon has been used since the initial commit on 2026-06-24, and Neon Auth since 2026-12-05)

> This record was written after the decision was made. No reasoning was written down at the time, so
> the context below comes from how the codebase and infrastructure use Neon. Correct anything that
> doesn't match the original intent.

## Context

- The web app (`apps/web`) and the API (`apps/api`) are both deployed to Vercel as serverless
  functions. DNS is on Netlify. All infrastructure is managed with Terraform (`infra/`).
- Serverless functions are short-lived and many can run at once, so the database needs to handle
  many short connections. It also needs to be reachable from Vercel, which can't join a private
  network such as an AWS VPC without Vercel's enterprise Secure Compute.
- We want isolated databases for testing: CI end-to-end tests (BGL-21) and a development environment
  for trying branches before merging.
- This is a small project with no budget. Running costs should stay at or near zero.
- Users need email and password sign-up and sign-in. The API needs a way to verify who is calling it.

## Decision

Use **Neon** for Postgres, and **Neon Auth** (Neon's managed Better Auth) for authentication.

- One Neon project (`aws-eu-west-2`, Postgres 18) holds the app's data (`infra/database.tf`).
- Neon Auth runs on the project's default branch and stores users and sessions in the `neon_auth`
  schema of the same database (`infra/auth.tf`).
- The web app signs users in through Neon Auth. The API checks Neon Auth JWTs against the branch's
  JWKS (`apps/api/src/auth.ts`) and uses the token's `sub` as the user ID.
- End-to-end tests in CI run against a temporary Neon branch made from a long-lived `e2e-base` branch.

## Alternatives considered

### AWS RDS + Amazon Cognito

- **Connectivity:** Vercel functions can't reach a private RDS instance, so the database would have
  to be publicly accessible. Connection pooling would need RDS Proxy, which costs extra.
- **No branching:** isolated test databases would mean restoring snapshots or running more
  instances. Cognito has no branching either, so tests would need a separate user pool.
- **Cost:** the AWS free tier is a limited-time credit for new accounts. After that, even a small
  RDS instance costs about $12–15 a month, plus storage and RDS Proxy.
- **More infrastructure:** a VPC, security groups and IAM, plus another provider in Terraform.
- **Users live outside Postgres:** profiles would have to be synced from Cognito.

### Self-hosted Better Auth on Neon Postgres

Better Auth can run inside the API against the same database. That's more code and configuration to
own (session handling, secrets, email flows later) than the managed version. It remains the easiest
way out of Neon Auth, because Neon Auth _is_ Better Auth (see Consequences).

## Consequences

### Positive

- Costs nothing on Neon's free plan.
- Neon's serverless driver and built-in pooling suit Vercel functions, and no private network is needed.
- Copy-on-write branches give cheap, isolated databases for CI and for development.
- Users and sessions live in our own Postgres database. App tables store the Neon Auth user ID
  (`neon_auth.user.id`). They don't use a foreign key to it, because Neon manages that table.
- Fewer providers: everything is Vercel, Neon, Netlify DNS and GitHub, all in Terraform.

### Negative

- **Neon Auth rate-limits sign-ups.** Parallel end-to-end tests hit 429 errors. We work around this by
  signing up a shared pool of test users once per run (commit `a9d3fd1`).
- **No protected branches on the free plan.** The CI API key used for end-to-end branches can also
  change or delete the production branch (`infra/deploy-pipeline.tf`).
- **Neon Auth can't be re-enabled** on a branch after it's been disabled, so the `neon_auth` resource
  has `prevent_destroy` set. A mistake here would rule out Neon Auth on the production branch for good.
- Neon doesn't document the JWT `iss` and `aud` values, so the API checks only the signature and expiry.
- We depend on Neon for both data and identity.

### If these limits start to hurt

In rough order of effort:

1. Upgrade to a paid Neon plan for protected branches and higher limits.
2. Run end-to-end tests against a Postgres container in CI, so the CI key needs no access to the
   production project.
3. Move from Neon Auth to self-hosted Better Auth in the API, keeping Neon Postgres. This removes the
   Neon Auth rate limits and the `prevent_destroy` lock-in, and keeps users in our own database.

Moving to RDS and Cognito is only worth reconsidering if the project outgrows Neon itself, not to get
around free-plan limits.
