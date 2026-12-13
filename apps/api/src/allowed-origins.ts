import { createMiddleware } from "hono/factory";

// Turns ALLOWED_ORIGINS into an origin check. Origins must match exactly
export function createOriginMatcher(allowedOrigins: string[]) {
  const allowed = new Set(allowedOrigins);

  return (origin: string): boolean => allowed.has(origin);
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Protects against cross-site request forgery. The session is a cookie, which browsers attach
// whatever page sent the request, so requests that change state must come from one of our own
// pages. Browsers always send Origin on those requests, and the web app's proxy passes it on
export function requireAllowedOrigin(isAllowed: (origin: string) => boolean) {
  return createMiddleware(async (c, next) => {
    if (!SAFE_METHODS.has(c.req.method)) {
      const origin = c.req.header("Origin");

      if (!origin || !isAllowed(origin)) {
        return c.json({ error: "Forbidden" }, 403);
      }
    }

    await next();
  });
}
