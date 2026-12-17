# 5. Let native apps reach the API through the web app's proxy

- **Status:** Accepted
- **Date:** 2026-12-16
- **Issue:** BGL-45
- **Amends:** [ADR 3](0003-authenticate-api-requests-with-the-session.md), whose rule that "the API
  answers only the web app" still holds, but now for more than browsers

## Context

The mobile app (`apps/mobile`) needs to sign in and call the API. Under ADR 3, the API answers only
the web app:

- Every request needs `PROXY_SECRET`, which only the web app's server has.
- The session is a Better Auth cookie on the web app's domain.
- Requests that change state need an `Origin` the API trusts, which was only the web app's
  (`requireAllowedOrigin`, and Better Auth's own check). This is the CSRF protection.

A native app has none of these: no browser to keep cookies or set `Origin`, and no way to keep a
secret in its binary.

## Decision

The mobile app talks to the web app's `/api` proxy, as the browser does:

- **Session:** Better Auth's Expo client plugin (`@better-auth/expo/client`) stores the session
  cookie in the device's secure storage (Keychain on iOS, Keystore on Android) and sends it as a
  `cookie` header. The proxy forwards it unchanged. `getApiHeaders()` in `src/auth/client.ts` gives
  the same headers for the API's own routes.
- **Origin:** the app sends its URL scheme as a standard `Origin` header, `boardgamelibrary://`, on
  every request. The proxy already forwards `Origin`. Native apps can set it, and browsers never
  send a custom scheme as `Origin`, so trusting it doesn't let web pages through.
- **Trust:** the API trusts the origins in `APP_ORIGINS` alongside `WEB_ORIGIN`, in both our CSRF
  check (`requireAllowedOrigin`) and Better Auth's (`trustedOrigins`). `APP_ORIGINS` accepts only a
  scheme followed by `://`, never `http` or `https`, so a web origin can't be trusted by mistake
  through it. It's set in Terraform (`infra/api-environment.tf`) for production, `.env` locally, and
  the end-to-end tests' config.
- **No server plugin:** we don't use Better Auth's Expo server plugin (`@better-auth/expo`). Its
  job is to copy the Expo client's `expo-origin` header into `Origin`, which we don't need when the
  app sends `Origin` itself. That keeps one header for the origin, checked the same way by Better
  Auth and our routes, and no change to the proxy. The plugin also supports social sign-in
  redirects, which we don't have. Add it if we do.
- **Better Auth's origin check is always on.** Better Auth skips it by default when it thinks it's
  under test. We turn that off (`disableOriginCheck: false`), so tests check the same CSRF rules as
  production.

### Production

The web app is behind Vercel Authentication until BGL-39 makes it public, so the app can't reach
production through it yet. We wait for BGL-39 rather than give the app a protection bypass: the
bypass token would have to ship in the app, where anyone can extract it, and it would let them past
Vercel Authentication for the web app too. Nothing needs production before the app is built for
testers (BGL-61).

## Alternatives considered

### Call the API directly

The app would call the API's own URL. But the API would need a second way in without
`PROXY_SECRET`, since a secret in the app binary isn't secret. It would also need its own rate-limit
IP source, as it couldn't trust the proxy's client IP header from the app, and it would no longer
have a single way in.

### Bearer tokens

Better Auth's `bearer` plugin would let the app send the session token as `Authorization: Bearer`.
It's more code on both sides, and the Expo client plugin already handles storage and sending the
cookie. Requests that change state would still need an origin check or another CSRF defence.

### Accept `expo-origin`

The API, or the proxy, could read the Expo client's `expo-origin` header, as Better Auth's server
plugin does. That means forwarding a second origin header through the proxy, and teaching our CSRF
check about it. Sending `Origin` itself is one header, with one meaning, everywhere.

## Consequences

### Positive

- One way into the API for every client, so `PROXY_SECRET`, rate limiting by client IP and session
  checks work the same for the app as for the browser.
- Signing out or deleting the account ends the app's session on the next request, as on the web.
  End-to-end tests check this through the proxy (`apps/e2e/tests/mobile-client.spec.ts`).
- No change to the proxy, and only a list of origins in the API.

### Negative

- The app depends on the web app being up, and its requests make one more hop: app → web app → API.
- The app must send `Origin` on every request. Its auth client does this itself; the data layer
  (BGL-46) must use `getApiHeaders()`.
- Anything that can send `Origin: boardgamelibrary://` and a stolen session cookie is treated as the
  app. This is the same as a stolen cookie with a forged `Origin` from a non-browser client today:
  CSRF protection is for browsers, which can't forge it.
- The app can't use production until BGL-39.
