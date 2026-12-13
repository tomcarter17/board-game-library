import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { createOriginMatcher, requireAllowedOrigin } from "./allowed-origins";

const matches = createOriginMatcher(["https://games.example.com", "http://localhost:3000"]);

describe("createOriginMatcher", () => {
  it.each(["https://games.example.com", "http://localhost:3000"])("allows %s", (origin) => {
    expect(matches(origin)).toBe(true);
  });

  it.each([
    // Wrong scheme, extra subdomain, port or suffix
    "http://games.example.com",
    "https://evil.games.example.com",
    "https://games.example.com:8443",
    "https://games.example.com.evil.com",
    "https://games-example.com",
    "http://localhost:3001",
    "",
  ])("rejects %j", (origin) => {
    expect(matches(origin)).toBe(false);
  });
});

describe("requireAllowedOrigin", () => {
  const app = new Hono()
    .use(requireAllowedOrigin(createOriginMatcher(["https://games.example.com"])))
    .all("/games", (c) => c.text("ok"));

  const request = (method: string, origin?: string) =>
    app.request("/games", { method, headers: origin ? { Origin: origin } : {} });

  it.each(["POST", "PUT", "PATCH", "DELETE"])(
    "lets through %s from an allowed origin",
    async (method) => {
      expect((await request(method, "https://games.example.com")).status).toBe(200);
    },
  );

  it.each(["POST", "PUT", "PATCH", "DELETE"])("rejects %s from another origin", async (method) => {
    const response = await request(method, "https://evil.example.com");

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Forbidden" });
  });

  it("rejects a state-changing request without an Origin", async () => {
    expect((await request("POST")).status).toBe(403);
  });

  it.each(["GET", "HEAD"])("lets through %s from anywhere", async (method) => {
    expect((await request(method)).status).toBe(200);
    expect((await request(method, "https://evil.example.com")).status).toBe(200);
  });
});
