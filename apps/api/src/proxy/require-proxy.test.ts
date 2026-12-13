import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { PROXY_SECRET_HEADER } from "./headers";
import { requireProxy } from "./require-proxy";

const SECRET = "a".repeat(32);

const app = new Hono().get("/games", requireProxy(SECRET), (c) => c.text("ok"));

const request = (secret?: string) =>
  app.request("/games", {
    headers: secret === undefined ? {} : { [PROXY_SECRET_HEADER]: secret },
  });

describe("requireProxy", () => {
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
