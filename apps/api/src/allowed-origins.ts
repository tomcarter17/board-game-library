import { createMiddleware } from "hono/factory";
import * as z from "zod";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// A native app's origin: its URL scheme with nothing after it, e.g. `boardgamelibrary://`. The app
// sends it as Origin itself (docs/adr/0005). Browsers never send a custom scheme as Origin, so
// trusting one doesn't let web pages in. http and https are refused, so a web origin can't be
// trusted by mistake through this list
export const appOriginSchema = z
  .string()
  .regex(/^[a-z][a-z0-9+.-]*:\/\/$/, "must be a URL scheme followed by ://, e.g. myapp://")
  .refine((origin) => !/^https?:/.test(origin), "must not be a web origin");

// Protects against cross-site request forgery. The session is a cookie, which browsers attach
// whatever page sent the request, so requests that change state must come from one of our own
// clients: the web app's pages, or a native app. Browsers always send Origin on those requests,
// and the web app's proxy passes it on. Native apps set it themselves
export function requireAllowedOrigin(allowedOrigins: readonly string[]) {
  const allowed = new Set(allowedOrigins);

  return createMiddleware(async (c, next) => {
    if (!SAFE_METHODS.has(c.req.method) && !allowed.has(c.req.header("Origin") ?? "")) {
      return c.json({ error: "Forbidden" }, 403);
    }

    await next();
  });
}
