import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth";
import type { ProfileRepository } from "../profiles/repository";
import { usernameRequired } from "../profiles/require-profile";
import type { CreateProfileResult, ProfileRow } from "../profiles/types";
import type { GroupRepository } from "./repository";
import { createGroupRoutes } from "./routes";
import { GROUP_NAME_MAX_LENGTH } from "./schemas";
import type {
  CreateGroupInput,
  GroupMemberRow,
  GroupRole,
  GroupRow,
  MemberGroupRow,
} from "./types";

// Mirrors DrizzleGroupRepository's scoping: a group is only visible to its members
class InMemoryGroupRepository implements GroupRepository {
  groups: GroupRow[] = [];
  members: { groupId: string; userId: string; role: GroupRole; joinedAt: Date }[] = [];
  // Shared with StubProfileRepository, standing in for the join to profiles
  profiles: ProfileRow[] = [];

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

  async getGroupMembers(userId: string, groupId: string) {
    if (!(await this.getGroup(userId, groupId))) {
      return undefined;
    }

    return this.members
      .filter((member) => member.groupId === groupId)
      .flatMap((member): GroupMemberRow[] => {
        const profile = this.profiles.find((row) => row.userId === member.userId);
        return profile ? [{ profile, role: member.role, joinedAt: member.joinedAt }] : [];
      })
      .sort(
        (a, b) =>
          Number(b.role === "owner") - Number(a.role === "owner") ||
          a.profile.username.toLowerCase().localeCompare(b.profile.username.toLowerCase()),
      );
  }

  // Stands in for joining a group (BGL-11) until there's a route for it
  addMember(groupId: string, userId: string) {
    this.members.push({ groupId, userId, role: "member", joinedAt: new Date() });
  }

  async createGroup(userId: string, input: CreateGroupInput) {
    const now = new Date();
    const group: GroupRow = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    this.groups.push(group);
    this.members.push({ groupId: group.id, userId, role: "owner", joinedAt: now });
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
  profileRepository.rows = ["alice", "bob", "Dave", "erin"].map((username) => ({
    userId: username.toLowerCase(),
    username,
    createdAt: new Date(),
  }));
  groupRepository.profiles = profileRepository.rows;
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
      {
        groupId: groupRepository.groups[0]?.id,
        userId: "alice",
        role: "owner",
        joinedAt: expect.any(Date),
      },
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

  describe("members", () => {
    it("lists a group's members to each of them, owner first and then by username", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "erin");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(group.id, "dave");

      for (const userId of ["alice", "bob"]) {
        const response = await as(userId, `/groups/${group.id}/members`);
        const members = (await response.json()) as { username: string; role: GroupRole }[];

        expect(response.status).toBe(200);
        expect(members.map(({ username, role }) => ({ username, role }))).toEqual([
          { username: "alice", role: "owner" },
          { username: "bob", role: "member" },
          { username: "Dave", role: "member" },
          { username: "erin", role: "member" },
        ]);
      }
    });

    it("only shows each member's public details", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await as("alice", `/groups/${group.id}/members`);

      expect(await response.json()).toEqual([
        { id: "alice", username: "alice", role: "owner", joinedAt: expect.any(String) },
      ]);
    });

    it("doesn't include members of other groups", async () => {
      const group = await createGroup("alice", "Friday night");
      const otherGroup = await createGroup("bob", "Bob's group");
      groupRepository.addMember(otherGroup.id, "erin");

      const response = await as("alice", `/groups/${group.id}/members`);
      const members = (await response.json()) as { username: string }[];

      expect(members.map((member) => member.username)).toEqual(["alice"]);
    });

    it("hides the member list from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await as("bob", `/groups/${group.id}/members`);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "Not Found" });
    });

    it("returns 404 for a group that doesn't exist", async () => {
      expect((await as("alice", `/groups/${crypto.randomUUID()}/members`)).status).toBe(404);
    });

    it("rejects a malformed group ID", async () => {
      expect((await as("alice", "/groups/not-a-uuid/members")).status).toBe(400);
    });
  });
});
