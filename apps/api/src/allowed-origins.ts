import { createMiddleware } from "hono/factory";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// Protects against cross-site request forgery. The session is a cookie, which browsers attach
// whatever page sent the request, so requests that change state must come from the web app's own
// pages. Browsers always send Origin on those requests, and the web app's proxy passes it on
export function requireAllowedOrigin(webOrigin: string) {
  return createMiddleware(async (c, next) => {
    if (!SAFE_METHODS.has(c.req.method) && c.req.header("Origin") !== webOrigin) {
      return c.json({ error: "Forbidden" }, 403);
    }

    await next();
  });
}
