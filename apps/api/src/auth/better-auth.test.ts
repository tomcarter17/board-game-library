import { describe, expect, it } from "vitest";

import type { DrizzleDb } from "../db/db";
import { createAuth } from "./better-auth";

// Signing out without a session cookie never reaches the database, so these run without one. Better
// Auth checks Origin only on requests that carry cookies, so each sends an unrelated one
const auth = createAuth({} as DrizzleDb, {
  baseUrl: "https://games.example.com",
  appOrigins: ["boardgamelibrary://"],
  secret: "a".repeat(32),
});

const signOut = (origin?: string) =>
  auth.handler(
    new Request("https://games.example.com/api/auth/sign-out", {
      method: "POST",
      headers: { cookie: "unrelated=1", ...(origin ? { origin } : {}) },
    }),
  );

describe("createAuth's origin check", () => {
  it.each(["https://games.example.com", "boardgamelibrary://"])(
    "lets through a request from %j",
    async (origin) => {
      expect((await signOut(origin)).status).toBe(200);
    },
  );

  it.each(["https://evil.example.com", "otherapp://", "exp://"])(
    "rejects a request from %j",
    async (origin) => {
      expect((await signOut(origin)).status).toBe(403);
    },
  );

  it("rejects a request without an Origin", async () => {
    expect((await signOut()).status).toBe(403);
  });
});
