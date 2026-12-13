import { Hono } from "hono";
import { describe, expect, it, vi } from "vitest";

import { requireSession, type SessionLookup } from "./middleware";

const appWith = (lookup: SessionLookup) => {
  const lookUpSession = vi.fn(async () => lookup);
  const app = new Hono().get("/me", requireSession(lookUpSession), (c) =>
    c.json({ userId: c.var.userId }),
  );
  return { app, lookUpSession };
};

describe("requireSession", () => {
  it("exposes the session's user ID", async () => {
    const { app } = appWith({ userId: "user-1", setCookies: [] });

    const response = await app.request("/me");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ userId: "user-1" });
  });

  it("looks the session up from the request's headers", async () => {
    const { app, lookUpSession } = appWith({ userId: "user-1", setCookies: [] });

    await app.request("/me", { headers: { Cookie: "session=abc" } });

    const [headers] = lookUpSession.mock.calls[0] as unknown as [Headers];
    expect(headers.get("cookie")).toBe("session=abc");
  });

  it("rejects a request without a session", async () => {
    const { app } = appWith({ userId: null, setCookies: [] });

    const response = await app.request("/me");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Unauthorized" });
  });

  it("passes on renewed session cookies", async () => {
    const { app } = appWith({ userId: "user-1", setCookies: ["a=1; Path=/", "b=2; Path=/"] });

    const response = await app.request("/me");

    expect(response.headers.getSetCookie()).toEqual(["a=1; Path=/", "b=2; Path=/"]);
  });

  it("passes on cookies that clear an expired session", async () => {
    const { app } = appWith({ userId: null, setCookies: ["a=; Max-Age=0"] });

    const response = await app.request("/me");

    expect(response.status).toBe(401);
    expect(response.headers.getSetCookie()).toEqual(["a=; Max-Age=0"]);
  });
});
