import { timingSafeEqual } from "node:crypto";

import { createMiddleware } from "hono/factory";

import { AUTH_PROXY_SECRET_HEADER } from "./proxy-headers";

// Lets through only requests from the web app: its /api proxy, which browsers call, and its
// server-side rendering. Browsers never call the API directly. That keeps the session cookie on the
// web app's domain, where it reaches the API without being shared across subdomains, and means the
// browser IP address the web app passes on, which rate limiting relies on, can be trusted
export function requireProxy(secret: string) {
  const expected = Buffer.from(secret);

  return createMiddleware(async (c, next) => {
    const given = Buffer.from(c.req.header(AUTH_PROXY_SECRET_HEADER) ?? "");

    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      return c.json({ error: "Not Found" }, 404);
    }

    await next();
  });
}
