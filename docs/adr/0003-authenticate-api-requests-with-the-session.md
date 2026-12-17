# 3. Authenticate API requests with the session, through the web app

- **Status:** Accepted
- **Date:** 2026-12-13
- **Supersedes:** the "API tokens" part of [ADR 2](0002-run-better-auth-in-the-api.md) (BGL-24)

## Context

ADR 2 kept the JWT flow from the Neon Auth days. The web app swapped the session for a 15-minute JWT
(`/api/auth/token`), and the browser and SSR sent it straight to the API as a Bearer token. That
made sense when sessions lived in Neon's service, and a signature check against Neon's public keys
was all the API could do. With Better Auth running in the API, the API can read sessions itself.

The JWT flow had two costs:

- **Revocation was slow.** A token stayed valid for up to 15 minutes after the user signed out.
  This also matters for deleting an account (BGL-18).
- **More code.** The `jwt` plugin, the `jwks` table, signing-key loading and caching in the API, a
  token cache in the browser, and a token fetch before every SSR request.

The session cookie lives on the web app's domain (`games.<domain>`). The browser used to call the
API on its own subdomain (`api.games.<domain>`), where the cookie doesn't go.

## Decision

The API checks the **Better Auth session** on every request (`requireSession` in
`apps/api/src/auth/middleware.ts`). The browser never calls the API directly:

- **Browser requests go through the web app.** The web app's `/api/*` route forwards to the API's
  `/api/*` (`proxyApiRequest` in `apps/web/src/api/server.ts`), the same way `/api/auth/*` already
  did. The cookie stays first-party, so it reaches the API with no cross-subdomain sharing.
- **SSR calls the API directly**, passing on the visitor's cookie.
- **The API answers only the web app.** Every route except `/api/health` requires
  `AUTH_PROXY_SECRET`, which the web app adds (`requireProxy`). The browser never calls the API
  directly, so the API has no CORS.
- **CSRF:** requests that change state must carry an `Origin` from `ALLOWED_ORIGINS`
  (`requireAllowedOrigin` in `apps/api/src/allowed-origins.ts`). Since previews were turned off,
  that's just the web app's origin, `WEB_ORIGIN`. The proxy passes on the browser's `Origin`. SSR loaders send the web app's own origin when the browser didn't send one: loaders run
  on page navigations, which anyone can trigger, so **loaders must never change state**.
- **Removed:** the `jwt` plugin, the `jwks` table (migration 0008), the `jose` dependency, the
  browser token cache and the `/token` calls. `AUTH_SECRET` still signs session cookies.

## Alternatives considered

### Share the cookie across subdomains

Better Auth's `crossSubDomainCookies` would set the cookie on `games.<domain>`, so it reaches
`api.games.<domain>` and the browser could keep calling the API directly. This is one fewer hop. But
web preview deployments run on `*.vercel.app`, which can't share a cookie with the API's domain, so
browser API calls in previews would no longer be signed in. It would also keep CORS, and need
`credentials: "include"` on every call.

**Update:** preview deployments have since been turned off, as they weren't used. That removes this
reason for not sharing the cookie, though the proxy was kept: it means one way into the API and no
CORS, and the extra hop hasn't been a problem.

### Keep the JWTs

A 15-minute window is arguably acceptable for a board game library, and the JWT check needs no
database lookup. But the API already queries the database on every protected request, so the extra
session lookup costs little. Keeping the JWTs would also mean keeping all the token code.

## Consequences

### Positive

- Signing out, or deleting a user, stops their access on the next request. An end-to-end test
  checks this (`apps/e2e/tests/accounts.spec.ts`).
- Less code and one less table. Nothing to rotate except `AUTH_SECRET` and `AUTH_PROXY_SECRET`.
- The API has a single way in, the web app, and the API's URL is no longer in the browser bundle.
- Web preview deployments keep working.

### Negative

- Every browser API call makes one more hop: browser → web app → API. Both run on Vercel.
- Every API request looks up the session in the database. Better Auth's `cookieCache` would avoid
  this, but would bring back a revocation delay, so it's off.
- A native app (`apps/mobile`) can't go through the web app's cookies. When it gets auth, it will
  need a way in that doesn't use the proxy secret, e.g. Better Auth's `bearer` plugin, with the API
  accepting session tokens as Bearer tokens from it.
  - **Update:** [ADR 5](0005-let-native-apps-reach-the-api-through-the-web-apps-proxy.md) sends the
    mobile app through the web app's proxy too. It keeps the session cookie itself and sends it as
    a header, so the API still answers only the web app.
- `AUTH_PROXY_SECRET` and its header (`x-auth-proxy-secret`) now guard every API route, not just
  auth. They keep their names to avoid changing the deployed secrets.
  - **Update:** they've since been renamed `PROXY_SECRET` and `x-proxy-secret` (the client IP
    header `x-proxy-client-ip`), and moved to `apps/api/src/proxy/`. `VITE_API_URL` is now
    `API_URL`, since only server code reads it.
