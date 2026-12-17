import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { appOriginSchema, requireAllowedOrigin } from "./allowed-origins";

describe("requireAllowedOrigin", () => {
  const app = new Hono()
    .use(requireAllowedOrigin(["https://games.example.com", "boardgamelibrary://"]))
    .all("/games", (c) => c.text("ok"));

  const request = (method: string, origin?: string) =>
    app.request("/games", { method, headers: origin ? { Origin: origin } : {} });

  it.each(["POST", "PUT", "PATCH", "DELETE"])(
    "lets through %s from the web app's origin",
    async (method) => {
      expect((await request(method, "https://games.example.com")).status).toBe(200);
    },
  );

  it.each(["POST", "PUT", "PATCH", "DELETE"])(
    "lets through %s from the mobile app's origin",
    async (method) => {
      expect((await request(method, "boardgamelibrary://")).status).toBe(200);
    },
  );

  it.each(["POST", "PUT", "PATCH", "DELETE"])("rejects %s from another origin", async (method) => {
    const response = await request(method, "https://evil.example.com");

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Forbidden" });
  });

  it.each([
    // Wrong scheme, extra subdomain, port or suffix
    "http://games.example.com",
    "https://evil.games.example.com",
    "https://games.example.com:8443",
    "https://games.example.com.evil.com",
    "https://games-example.com",
    // Another app's scheme, or the app's scheme with more after it
    "otherapp://",
    "boardgamelibrary://evil.example.com",
    "boardgamelibrary:",
    "exp://",
    "",
  ])("rejects a state-changing request from %j", async (origin) => {
    expect((await request("POST", origin)).status).toBe(403);
  });

  it("rejects a state-changing request without an Origin", async () => {
    expect((await request("POST")).status).toBe(403);
  });

  it("lets in only the web app when no app origins are allowed", async () => {
    const webOnly = new Hono()
      .use(requireAllowedOrigin(["https://games.example.com"]))
      .post("/games", (c) => c.text("ok"));

    const post = (origin: string) =>
      webOnly.request("/games", { method: "POST", headers: { Origin: origin } });

    expect((await post("https://games.example.com")).status).toBe(200);
    expect((await post("boardgamelibrary://")).status).toBe(403);
  });

  it.each(["GET", "HEAD"])("lets through %s from anywhere", async (method) => {
    expect((await request(method)).status).toBe(200);
    expect((await request(method, "https://evil.example.com")).status).toBe(200);
  });
});

describe("appOriginSchema", () => {
  it.each(["boardgamelibrary://", "my-app://", "com.example.app://"])("accepts %j", (origin) => {
    expect(appOriginSchema.safeParse(origin).success).toBe(true);
  });

  it.each([
    // Web origins must come through WEB_ORIGIN, not this list
    "https://",
    "http://",
    "https://games.example.com",
    // Anything after the scheme, or no //
    "boardgamelibrary://host",
    "boardgamelibrary:///",
    "boardgamelibrary:",
    "boardgamelibrary",
    // Not a valid scheme
    "1app://",
    "BoardGameLibrary://",
    "",
  ])("rejects %j", (origin) => {
    expect(appOriginSchema.safeParse(origin).success).toBe(false);
  });
});
