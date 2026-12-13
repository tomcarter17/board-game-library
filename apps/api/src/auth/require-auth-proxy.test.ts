import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { AUTH_PROXY_SECRET_HEADER } from "./proxy-headers.js";
import { requireAuthProxy } from "./require-auth-proxy.js";

const SECRET = "a".repeat(32);

const app = new Hono().get("/auth/session", requireAuthProxy(SECRET), (c) => c.text("ok"));

const request = (secret?: string) =>
  app.request("/auth/session", {
    headers: secret === undefined ? {} : { [AUTH_PROXY_SECRET_HEADER]: secret },
  });

describe("requireAuthProxy", () => {
  it("lets through a request with the proxy's secret", async () => {
    expect((await request(SECRET)).status).toBe(200);
  });

  it("hides the route from a request without the secret", async () => {
    expect((await request()).status).toBe(404);
  });

  it("hides the route from a request with the wrong secret", async () => {
    expect((await request("b".repeat(32))).status).toBe(404);
    expect((await request("short")).status).toBe(404);
  });
});
