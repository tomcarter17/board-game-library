import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth";
import type { ProfileRepository } from "../profiles/repository";
import { usernameRequired } from "../profiles/require-profile";
import type { CreateProfileResult, ProfileRow } from "../profiles/types";
import type { GroupRepository } from "./repository";
import { createGroupRoutes } from "./routes";
import { GROUP_NAME_MAX_LENGTH } from "./schemas";
import type { CreateGroupInput, GroupRole, GroupRow, MemberGroupRow } from "./types";

// Mirrors DrizzleGroupRepository's scoping: a group is only visible to its members
class InMemoryGroupRepository implements GroupRepository {
  groups: GroupRow[] = [];
  members: { groupId: string; userId: string; role: GroupRole }[] = [];

  private memberGroups(userId: string): MemberGroupRow[] {
    return this.members
      .filter((member) => member.userId === userId)
      .flatMap((member) => {
        const group = this.groups.find((row) => row.id === member.groupId);
        return group ? [{ ...group, role: member.role }] : [];
      });
  }

  async getGroup(userId: string, groupId: string) {
    return this.memberGroups(userId).find((group) => group.id === groupId);
  }

  async getGroupList(userId: string) {
    return this.memberGroups(userId).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createGroup(userId: string, input: CreateGroupInput) {
    const now = new Date();
    const group: GroupRow = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    this.groups.push(group);
    this.members.push({ groupId: group.id, userId, role: "owner" });
    return { ...group, role: "owner" as const };
  }
}

// Only lookups are needed here; choosing usernames is tested in profiles/routes.test.ts
class StubProfileRepository implements ProfileRepository {
  rows: ProfileRow[] = [];

  async getProfile(userId: string) {
    return this.rows.find((row) => row.userId === userId);
  }

  async isUsernameAvailable() {
    return true;
  }

  async createProfile(): Promise<CreateProfileResult> {
    throw new Error("Not used in these tests");
  }
}

let groupRepository: InMemoryGroupRepository;
let profileRepository: StubProfileRepository;
let app: Hono<{ Variables: AuthVariables }>;

// Stands in for requireAuth (tested in auth.test.ts): the caller's user ID comes from a header
const as = (userId: string, path: string, init: { method?: string; body?: unknown } = {}) =>
  app.request(path, {
    method: init.method,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    headers: { "Content-Type": "application/json", "X-Test-User": userId },
  });

const createGroup = async (userId: string, name: string) => {
  const response = await as(userId, "/groups", { method: "POST", body: { name } });
  return (await response.json()) as { id: string; name: string; role: GroupRole };
};

beforeEach(() => {
  groupRepository = new InMemoryGroupRepository();
  profileRepository = new StubProfileRepository();
  profileRepository.rows = ["alice", "bob"].map((userId) => ({
    userId,
    username: userId,
    createdAt: new Date(),
  }));
  app = new Hono<{ Variables: AuthVariables }>()
    .use(async (c, next) => {
      c.set("userId", c.req.header("X-Test-User") ?? "");
      await next();
    })
    .route("/groups", createGroupRoutes(groupRepository, profileRepository));
});

describe("group routes", () => {
  it("creates a group with the creator as its owner", async () => {
    const response = await as("alice", "/groups", {
      method: "POST",
      body: { name: "  Friday night  " },
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ name: "Friday night", role: "owner" });
    expect(groupRepository.members).toEqual([
      { groupId: groupRepository.groups[0]?.id, userId: "alice", role: "owner" },
    ]);
  });

  it("ignores an owner or role sent in the request body", async () => {
    const response = await as("alice", "/groups", {
      method: "POST",
      body: { name: "Friday night", userId: "bob", role: "member" },
    });

    expect(await response.json()).toMatchObject({ role: "owner" });
    expect(groupRepository.members.map((member) => member.userId)).toEqual(["alice"]);
  });

  it.each([
    ["empty", ""],
    ["only spaces", "   "],
    ["too long", "a".repeat(GROUP_NAME_MAX_LENGTH + 1)],
  ])("rejects a name that's %s", async (_, name) => {
    expect((await as("alice", "/groups", { method: "POST", body: { name } })).status).toBe(400);
    expect(groupRepository.groups).toHaveLength(0);
  });

  it("lets a user create several groups and lists them by name", async () => {
    await createGroup("alice", "Work");
    await createGroup("alice", "Family");
    await createGroup("bob", "Bob's group");

    const response = await as("alice", "/groups");
    const groups = (await response.json()) as { name: string }[];

    expect(groups.map((group) => group.name)).toEqual(["Family", "Work"]);
  });

  it("returns a group to its members", async () => {
    const group = await createGroup("alice", "Friday night");

    const response = await as("alice", `/groups/${group.id}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: group.id, role: "owner" });
  });

  it("hides a group from users who aren't members", async () => {
    const group = await createGroup("alice", "Friday night");

    const response = await as("bob", `/groups/${group.id}`);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Not Found" });
  });

  it("rejects a malformed group ID", async () => {
    expect((await as("alice", "/groups/not-a-uuid")).status).toBe(400);
  });

  it("requires a username first", async () => {
    const response = await as("carol", "/groups", { method: "POST", body: { name: "Mine" } });

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual(usernameRequired);
    expect(groupRepository.groups).toHaveLength(0);
  });
});
