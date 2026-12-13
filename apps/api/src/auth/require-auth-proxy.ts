import { timingSafeEqual } from "node:crypto";

import { createMiddleware } from "hono/factory";

import { AUTH_PROXY_SECRET_HEADER } from "./proxy-headers.js";

// Lets through only requests from the web app's /api/auth proxy. Browsers never call the API's
// auth routes directly: the proxy keeps session cookies on the web app's domain, and passes on the
// browser's IP address, which rate limiting relies on and which a direct caller could fake
export function requireAuthProxy(secret: string) {
  const expected = Buffer.from(secret);

  return createMiddleware(async (c, next) => {
    const given = Buffer.from(c.req.header(AUTH_PROXY_SECRET_HEADER) ?? "");

    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      return c.json({ error: "Not Found" }, 404);
    }

    await next();
  });
}
