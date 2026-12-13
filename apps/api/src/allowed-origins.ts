import { createMiddleware } from "hono/factory";

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Turns ALLOWED_ORIGINS entries into an origin check. Entries are exact origins, or patterns where
// `*` stands for one or more letters, digits or hyphens within a single hostname label, e.g.
// `https://my-app-*-my-team.vercel.app` for Vercel preview deployments. A `*` never matches a `.`,
// so a pattern can't be stretched across subdomains
export function createOriginMatcher(allowedOrigins: string[]) {
  const patterns = allowedOrigins.map(
    (allowed) => new RegExp(`^${allowed.split("*").map(escapeRegExp).join("[a-z0-9-]+")}$`),
  );

  return (origin: string): boolean => patterns.some((pattern) => pattern.test(origin));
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
