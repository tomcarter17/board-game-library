import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth/middleware.js";
import type { ProfileRepository } from "./repository.js";
import { requireProfile, usernameRequired } from "./require-profile.js";
import { createProfileRoutes } from "./routes.js";
import { toPublicUserResponse } from "./serializers.js";
import type { CreateProfileResult, ProfileRow } from "./types.js";

// Mirrors the database's constraints: one profile per user, usernames unique ignoring case
class InMemoryProfileRepository implements ProfileRepository {
  rows: ProfileRow[] = [];

  async getProfile(userId: string) {
    return this.rows.find((row) => row.userId === userId);
  }

  async isUsernameAvailable(username: string) {
    return !this.rows.some((row) => row.username.toLowerCase() === username.toLowerCase());
  }

  async createProfile(userId: string, username: string): Promise<CreateProfileResult> {
    if (await this.getProfile(userId)) return { status: "profile-exists" };
    if (!(await this.isUsernameAvailable(username))) return { status: "username-taken" };

    const profile: ProfileRow = { userId, username, createdAt: new Date() };
    this.rows.push(profile);
    return { status: "created", profile };
  }
}

let repository: InMemoryProfileRepository;
let app: Hono<{ Variables: AuthVariables }>;

// Stands in for requireAuth (tested in auth.test.ts): the caller's user ID comes from a header
const as = (userId: string, path: string, init: { method?: string; body?: unknown } = {}) =>
  app.request(path, {
    method: init.method,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    headers: { "Content-Type": "application/json", "X-Test-User": userId },
  });

const chooseUsername = (userId: string, username: string) =>
  as(userId, "/profile", { method: "POST", body: { username } });

const checkAvailability = (username: string) =>
  as("alice", `/profile/username-availability?username=${encodeURIComponent(username)}`);

beforeEach(() => {
  repository = new InMemoryProfileRepository();
  app = new Hono<{ Variables: AuthVariables }>()
    .use(async (c, next) => {
      c.set("userId", c.req.header("X-Test-User") ?? "");
      await next();
    })
    .route("/profile", createProfileRoutes(repository));
});

describe("profile routes", () => {
  it("lets a user choose a username, and keeps it as typed", async () => {
    const response = await chooseUsername("alice", "Sam_Plays");

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ username: "Sam_Plays" });
    expect(repository.rows).toEqual([expect.objectContaining({ userId: "alice" })]);
  });

  it("returns the signed-in user's profile", async () => {
    await chooseUsername("alice", "sam");

    const response = await as("alice", "/profile");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ username: "sam" });
  });

  it("returns 404 before a username has been chosen", async () => {
    expect((await as("alice", "/profile")).status).toBe(404);
  });

  it.each(["abc", "a".repeat(20), "sam_plays", "Sam-99", "___"])("accepts %j", async (username) => {
    expect((await chooseUsername("alice", username)).status).toBe(201);
  });

  it.each([
    ["too short", "ab"],
    ["too long", "a".repeat(21)],
    ["a space", "sam plays"],
    ["an accented letter", "josé"],
    ["a Cyrillic lookalike", "sаm"],
    ["a symbol", "sam!"],
    ["a full stop", "sam.plays"],
    ["empty", ""],
  ])("rejects a username with %s", async (_, username) => {
    expect((await chooseUsername("alice", username)).status).toBe(400);
    expect(repository.rows).toHaveLength(0);
  });

  it("rejects a username that's taken, ignoring case", async () => {
    await chooseUsername("alice", "sam");

    const response = await chooseUsername("bob", "Sam");

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Username taken" });
  });

  it("doesn't let a user change their username", async () => {
    await chooseUsername("alice", "sam");

    const response = await chooseUsername("alice", "samuel");

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Username already chosen" });
    expect(repository.rows.map((row) => row.username)).toEqual(["sam"]);
  });

  it("reports whether a username is available, ignoring case", async () => {
    await chooseUsername("bob", "sam");

    expect(await (await checkAvailability("SAM")).json()).toEqual({
      username: "SAM",
      available: false,
    });
    expect(await (await checkAvailability("samuel")).json()).toEqual({
      username: "samuel",
      available: true,
    });
  });

  it("rejects an availability check for an invalid username", async () => {
    expect((await checkAvailability("ab")).status).toBe(400);
  });
});

describe("requireProfile", () => {
  beforeEach(() => {
    app = new Hono<{ Variables: AuthVariables }>()
      .use(async (c, next) => {
        c.set("userId", c.req.header("X-Test-User") ?? "");
        await next();
      })
      .route("/profile", createProfileRoutes(repository))
      .get("/needs-profile", requireProfile(repository), (c) =>
        c.json({ username: c.var.profile.username }),
      );
  });

  it("rejects users without a username, with a code the app can act on", async () => {
    const response = await as("alice", "/needs-profile");

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual(usernameRequired);
  });

  it("lets users with a username through", async () => {
    await chooseUsername("alice", "sam");

    const response = await as("alice", "/needs-profile");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ username: "sam" });
  });
});

describe("toPublicUserResponse", () => {
  it("returns only the ID and username, even if the row carries other details", () => {
    const row = {
      userId: "alice",
      username: "sam",
      createdAt: new Date(),
      email: "alice@example.com",
    } as ProfileRow;

    expect(toPublicUserResponse(row)).toEqual({ id: "alice", username: "sam" });
  });
});
