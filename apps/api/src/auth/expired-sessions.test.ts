import { drizzle } from "drizzle-orm/pg-proxy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { DrizzleDb } from "../db/db";
import { createAuth } from "./better-auth";

const now = new Date("2026-06-15T12:00:00.000Z");

// Creates a session the way signing in does, on a database that only records the queries it's sent
async function createSession({ failDelete = false } = {}) {
  const queries: { sql: string; params: unknown[] }[] = [];
  const db = drizzle(async (sql, params) => {
    queries.push({ sql, params });
    if (sql.startsWith("delete") && failDelete) {
      throw new Error("Connection lost");
    }
    // The inserted row: id, token, expires_at, ip_address, user_agent, user_id, created_at, updated_at
    const timestamp = now.toISOString();
    return sql.startsWith("insert")
      ? { rows: [["session-1", "token-1", timestamp, "", "", "user-1", timestamp, timestamp]] }
      : { rows: [] };
  });
  const auth = createAuth(db as unknown as DrizzleDb, {
    baseUrl: "https://games.example.com",
    appOrigins: [],
    secret: "a".repeat(32),
  });
  const { internalAdapter } = await auth.$context;

  return { session: await internalAdapter.createSession("user-1"), queries };
}

describe("creating a session", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("deletes only the sessions that have expired", async () => {
    const { queries } = await createSession();

    expect(queries.map(({ sql }) => sql.split(" ")[0])).toEqual(["insert", "delete"]);
    expect(queries[1]).toEqual({
      sql: 'delete from "sessions" where "sessions"."expires_at" < $1',
      params: [now.toISOString()],
    });
  });

  it("still succeeds when deleting expired sessions fails", async () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});

    const { session } = await createSession({ failDelete: true });

    expect(session).toMatchObject({ token: "token-1", userId: "user-1" });
    expect(logError).toHaveBeenCalledOnce();
  });
});
