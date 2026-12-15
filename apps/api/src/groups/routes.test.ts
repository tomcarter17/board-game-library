import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth/middleware";
import type { GameRow } from "../games/types";
import type { ProfileRepository } from "../profiles/repository";
import { usernameRequired } from "../profiles/require-profile";
import type { CreateProfileResult, ProfileRow } from "../profiles/types";
import { createInviteRoutes, inviteInvalid } from "./invite-routes";
import { hashInviteToken } from "./invite-token";
import type { GroupRepository } from "./repository";
import { createGroupRoutes, newOwnerNotMember, ownerMustTransfer, ownerRequired } from "./routes";
import { GROUP_NAME_MAX_LENGTH } from "./schemas";
import type {
  CreateGroupInput,
  GroupGameRow,
  GroupInviteRow,
  GroupMemberRow,
  GroupRole,
  GroupRow,
  MemberGroupRow,
  RenameGroupInput,
} from "./types";

// Mirrors DrizzleGroupRepository's scoping: a group is only visible to its members
class InMemoryGroupRepository implements GroupRepository {
  groups: GroupRow[] = [];
  members: { groupId: string; userId: string; role: GroupRole; joinedAt: Date }[] = [];
  invites: GroupInviteRow[] = [];
  // Shared with StubProfileRepository, standing in for the join to profiles
  profiles: ProfileRow[] = [];
  // Stand-ins for games and group_games. Sharing itself is tested in games/routes.test.ts
  games: GameRow[] = [];
  shares: { groupId: string; gameId: string; sharedAt: Date }[] = [];

  // Setup shortcut: adds a game to its owner's library and shares it with the group
  shareGame(groupId: string, userId: string, name: string) {
    const now = new Date();
    const game: GameRow = {
      id: crypto.randomUUID(),
      catalogId: null,
      name,
      minimumPlayers: 2,
      maximumPlayers: 4,
      playCount: 3,
      createdAt: now,
      updatedAt: now,
      userId,
    };
    this.games.push(game);
    this.shares.push({ groupId, gameId: game.id, sharedAt: now });
    return game;
  }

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

  async getGroupGames(userId: string, groupId: string) {
    if (!(await this.getGroup(userId, groupId))) {
      return undefined;
    }

    return this.shares
      .filter((share) => share.groupId === groupId)
      .flatMap((share): GroupGameRow[] => {
        const game = this.games.find((row) => row.id === share.gameId);
        const owner = this.profiles.find((row) => row.userId === game?.userId);
        const ownerIsMember = this.members.some(
          (member) => member.groupId === groupId && member.userId === game?.userId,
        );
        return game && owner && ownerIsMember ? [{ game, owner, sharedAt: share.sharedAt }] : [];
      })
      .sort(
        (a, b) =>
          a.game.name.toLowerCase().localeCompare(b.game.name.toLowerCase()) ||
          a.owner.username.toLowerCase().localeCompare(b.owner.username.toLowerCase()),
      );
  }

  // Setup shortcut for tests that aren't about invites
  addMember(groupId: string, userId: string) {
    this.members.push({ groupId, userId, role: "member", joinedAt: new Date() });
  }

  async leaveGroup(groupId: string, userId: string) {
    const membership = this.members.find(
      (member) => member.groupId === groupId && member.userId === userId,
    );

    if (!membership) return "not-member" as const;

    if (membership.role === "owner") {
      if (this.members.some((member) => member.groupId === groupId && member !== membership)) {
        return "owner-with-members" as const;
      }

      // Stands in for the cascade from groups
      this.groups = this.groups.filter((group) => group.id !== groupId);
      this.members = this.members.filter((member) => member.groupId !== groupId);
      this.invites = this.invites.filter((invite) => invite.groupId !== groupId);
      this.shares = this.shares.filter((share) => share.groupId !== groupId);
      return "deleted-group" as const;
    }

    const ownGameIds = new Set(
      this.games.filter((game) => game.userId === userId).map((game) => game.id),
    );
    this.shares = this.shares.filter(
      (share) => share.groupId !== groupId || !ownGameIds.has(share.gameId),
    );
    this.members = this.members.filter((member) => member !== membership);
    return "left" as const;
  }

  async deleteGroup(groupId: string, ownerId: string) {
    const isOwner = this.members.some(
      (member) =>
        member.groupId === groupId && member.userId === ownerId && member.role === "owner",
    );
    if (!isOwner) return "not-owner" as const;

    // Stands in for the cascade from groups
    this.groups = this.groups.filter((group) => group.id !== groupId);
    this.members = this.members.filter((member) => member.groupId !== groupId);
    this.invites = this.invites.filter((invite) => invite.groupId !== groupId);
    this.shares = this.shares.filter((share) => share.groupId !== groupId);
    return "deleted" as const;
  }

  async transferOwnership(groupId: string, ownerId: string, newOwnerId: string) {
    const find = (userId: string) =>
      this.members.find((member) => member.groupId === groupId && member.userId === userId);
    const owner = find(ownerId);
    const newOwner = find(newOwnerId);

    if (owner?.role !== "owner") return "not-owner" as const;
    if (!newOwner || newOwner.role === "owner") return "not-member" as const;

    owner.role = "member";
    newOwner.role = "owner";
    for (const invite of this.invites) {
      if (invite.groupId === groupId && invite.createdBy === ownerId && this.isPending(invite)) {
        invite.revokedAt = new Date();
      }
    }
    return "transferred" as const;
  }

  async createInvite(groupId: string, createdBy: string, tokenHash: string) {
    const invite: GroupInviteRow = {
      id: crypto.randomUUID(),
      groupId,
      tokenHash,
      createdBy,
      createdAt: new Date(),
      revokedAt: null,
      usedBy: null,
      usedAt: null,
    };
    this.invites.push(invite);
    return invite;
  }

  private isPending(invite: GroupInviteRow) {
    return !invite.revokedAt && !invite.usedAt;
  }

  async getPendingInvites(groupId: string) {
    return this.invites
      .filter((invite) => invite.groupId === groupId && this.isPending(invite))
      .reverse();
  }

  async revokeInvite(groupId: string, inviteId: string) {
    const invite = this.invites.find(
      (row) => row.id === inviteId && row.groupId === groupId && this.isPending(row),
    );
    if (invite) invite.revokedAt = new Date();
    return !!invite;
  }

  private findValidInvite(tokenHash: string) {
    return this.invites.find(
      (invite) =>
        invite.tokenHash === tokenHash &&
        this.isPending(invite) &&
        this.members.some(
          (member) =>
            member.groupId === invite.groupId &&
            member.userId === invite.createdBy &&
            member.role === "owner",
        ),
    );
  }

  async getInvitePreview(userId: string, tokenHash: string) {
    const invite = this.findValidInvite(tokenHash);
    const group = this.groups.find((row) => row.id === invite?.groupId);
    const invitedBy = this.profiles.find((row) => row.userId === invite?.createdBy);
    if (!group || !invitedBy) return undefined;

    return {
      group,
      memberCount: this.members.filter((member) => member.groupId === group.id).length,
      invitedBy,
      isMember: !!(await this.getGroup(userId, group.id)),
    };
  }

  async acceptInvite(userId: string, tokenHash: string) {
    const invite = this.findValidInvite(tokenHash);
    if (!invite) return undefined;

    const existing = await this.getGroup(userId, invite.groupId);
    if (existing) return { group: existing, joined: false };

    this.addMember(invite.groupId, userId);
    invite.usedBy = userId;
    invite.usedAt = new Date();
    const group = await this.getGroup(userId, invite.groupId);
    if (!group) throw new Error("Just joined, but can't see the group");
    return { group, joined: true };
  }

  async createGroup(userId: string, input: CreateGroupInput) {
    const now = new Date();
    const group: GroupRow = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    this.groups.push(group);
    this.members.push({ groupId: group.id, userId, role: "owner", joinedAt: now });
    return { ...group, role: "owner" as const };
  }

  async renameGroup(groupId: string, ownerId: string, input: RenameGroupInput) {
    const group = this.groups.find((row) => row.id === groupId);
    const isOwner = this.members.some(
      (member) =>
        member.groupId === groupId && member.userId === ownerId && member.role === "owner",
    );
    if (!group || !isOwner) return undefined;

    Object.assign(group, input, { updatedAt: new Date() });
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

// Stands in for requireAuth (tested in auth/middleware.test.ts): the caller's user ID comes from a header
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

const createInvite = async (userId: string, groupId: string) => {
  const response = await as(userId, `/groups/${groupId}/invites`, { method: "POST" });
  return (await response.json()) as { id: string; token: string; createdAt: string };
};

const accept = (userId: string, token: string) =>
  as(userId, "/invites/accept", { method: "POST", body: { token } });

const preview = (userId: string, token: string) =>
  as(userId, "/invites/preview", { method: "POST", body: { token } });

const transferOwnership = (userId: string, groupId: string, newOwnerId: string) =>
  as(userId, `/groups/${groupId}/owner`, { method: "PUT", body: { userId: newOwnerId } });

const rename = (userId: string, groupId: string, body: unknown) =>
  as(userId, `/groups/${groupId}`, { method: "PATCH", body });

const deleteGroup = (userId: string, groupId: string) =>
  as(userId, `/groups/${groupId}`, { method: "DELETE" });

const leave = (userId: string, groupId: string) =>
  as(userId, `/groups/${groupId}/membership`, { method: "DELETE" });

const roles = (groupId: string) =>
  Object.fromEntries(
    groupRepository.members
      .filter((member) => member.groupId === groupId)
      .map((member) => [member.userId, member.role]),
  );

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
    .route("/groups", createGroupRoutes(groupRepository, profileRepository))
    .route("/invites", createInviteRoutes(groupRepository, profileRepository));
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

  describe("library", () => {
    const library = async (userId: string, groupId: string) => {
      const response = await as(userId, `/groups/${groupId}/games`);
      return (await response.json()) as { name: string; owner: { username: string } }[];
    };

    it("lists the games members have shared, by name, with who owns each", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.shareGame(group.id, "bob", "Catan");
      groupRepository.shareGame(group.id, "alice", "azul");
      groupRepository.shareGame(group.id, "alice", "Catan");

      for (const userId of ["alice", "bob"]) {
        const games = await library(userId, group.id);

        expect(games.map(({ name, owner }) => ({ name, owner: owner.username }))).toEqual([
          { name: "azul", owner: "alice" },
          { name: "Catan", owner: "alice" },
          { name: "Catan", owner: "bob" },
        ]);
      }
    });

    it("only shows each game's details and its owner's public details", async () => {
      const group = await createGroup("alice", "Friday night");
      const game = groupRepository.shareGame(group.id, "alice", "Catan");

      const response = await as("alice", `/groups/${group.id}/games`);

      expect(await response.json()).toEqual([
        {
          id: game.id,
          name: "Catan",
          minimumPlayers: 2,
          maximumPlayers: 4,
          owner: { id: "alice", username: "alice" },
          sharedAt: expect.any(String),
        },
      ]);
    });

    it("doesn't include games shared only with other groups", async () => {
      const group = await createGroup("alice", "Friday night");
      const otherGroup = await createGroup("alice", "Work");
      groupRepository.shareGame(otherGroup.id, "alice", "Catan");

      expect(await library("alice", group.id)).toEqual([]);
    });

    it("leaves out games whose owner is no longer in the group", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.shareGame(group.id, "bob", "Catan");
      // Leaving also unshares their games; drop only the membership to check the library's own filter
      groupRepository.members = groupRepository.members.filter((member) => member.userId !== "bob");

      expect(await library("alice", group.id)).toEqual([]);
    });

    it("hides the library from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.shareGame(group.id, "alice", "Catan");

      const response = await as("bob", `/groups/${group.id}/games`);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "Not Found" });
    });

    it("rejects a malformed group ID", async () => {
      expect((await as("alice", "/groups/not-a-uuid/games")).status).toBe(400);
    });
  });

  describe("renaming", () => {
    it("lets the owner rename the group, trimming the new name", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await rename("alice", group.id, { name: "  Saturday night  " });

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({
        id: group.id,
        name: "Saturday night",
        role: "owner",
      });
    });

    it("shows members the new name straight away", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");

      await rename("alice", group.id, { name: "Saturday night" });

      expect(await (await as("bob", `/groups/${group.id}`)).json()).toMatchObject({
        name: "Saturday night",
        role: "member",
      });
      expect(await (await as("bob", "/groups")).json()).toEqual([
        expect.objectContaining({ name: "Saturday night" }),
      ]);
    });

    it("doesn't let other members rename the group", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");

      const response = await rename("bob", group.id, { name: "Bob's group" });

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual(ownerRequired);
      expect(groupRepository.groups[0]?.name).toBe("Friday night");
    });

    it("lets the new owner rename the group once ownership is handed over, and stops the old one", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await transferOwnership("alice", group.id, "bob");

      expect((await rename("alice", group.id, { name: "Alice's group" })).status).toBe(403);
      expect((await rename("bob", group.id, { name: "Bob's group" })).status).toBe(200);
      expect(groupRepository.groups[0]?.name).toBe("Bob's group");
    });

    it("hides the group from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await rename("bob", group.id, { name: "Bob's group" });

      expect(response.status).toBe(404);
      expect(groupRepository.groups[0]?.name).toBe("Friday night");
    });

    it.each([
      ["no name", {}],
      ["an empty name", { name: "" }],
      ["a name of only spaces", { name: "   " }],
      ["a name that's too long", { name: "a".repeat(GROUP_NAME_MAX_LENGTH + 1) }],
    ])("rejects %s", async (_, body) => {
      const group = await createGroup("alice", "Friday night");

      expect((await rename("alice", group.id, body)).status).toBe(400);
      expect(groupRepository.groups[0]?.name).toBe("Friday night");
    });

    it("rejects a malformed group ID", async () => {
      expect((await rename("alice", "not-a-uuid", { name: "Saturday night" })).status).toBe(400);
    });
  });

  describe("transferring ownership", () => {
    it("lets the owner make another member the owner, straight away", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(group.id, "erin");

      const response = await transferOwnership("alice", group.id, "bob");

      expect(response.status).toBe(200);
      // The group as Alice now sees it
      expect(await response.json()).toMatchObject({ id: group.id, role: "member" });
      expect(roles(group.id)).toEqual({ alice: "member", bob: "owner", erin: "member" });
    });

    it("lets the new owner do what only owners can, and stops the old owner", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await transferOwnership("alice", group.id, "bob");

      expect((await as("bob", `/groups/${group.id}/invites`)).status).toBe(200);
      expect((await as("alice", `/groups/${group.id}/invites`)).status).toBe(403);
      expect((await transferOwnership("alice", group.id, "bob")).status).toBe(403);
    });

    it("doesn't let other members transfer ownership", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(group.id, "erin");

      const response = await transferOwnership("bob", group.id, "erin");

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual(ownerRequired);
      expect(roles(group.id)).toEqual({ alice: "owner", bob: "member", erin: "member" });
    });

    it("hides the group from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await transferOwnership("bob", group.id, "bob");

      expect(response.status).toBe(404);
      expect(roles(group.id)).toEqual({ alice: "owner" });
    });

    it.each([
      ["someone who isn't a member", "bob"],
      ["a member of another group", "erin"],
      ["a user who doesn't exist", "nobody"],
      ["the owner themselves", "alice"],
    ])("won't transfer ownership to %s", async (_, newOwnerId) => {
      const group = await createGroup("alice", "Friday night");
      const other = await createGroup("erin", "Erin's group");
      const invite = await createInvite("alice", group.id);

      const response = await transferOwnership("alice", group.id, newOwnerId);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual(newOwnerNotMember);
      expect(roles(group.id)).toEqual({ alice: "owner" });
      expect(roles(other.id)).toEqual({ erin: "owner" });
      // Nothing changed, so the owner's invites still work
      expect((await preview("dave", invite.token)).status).toBe(200);
    });

    it.each([
      ["no new owner", {}],
      ["an empty new owner", { userId: "" }],
    ])("rejects a request with %s", async (_, body) => {
      const group = await createGroup("alice", "Friday night");

      const response = await as("alice", `/groups/${group.id}/owner`, { method: "PUT", body });

      expect(response.status).toBe(400);
      expect(roles(group.id)).toEqual({ alice: "owner" });
    });

    it("rejects a malformed group ID", async () => {
      expect((await transferOwnership("alice", "not-a-uuid", "bob")).status).toBe(400);
    });

    it("revokes the old owner's unused invites, so they don't work again if it's handed back", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      const invite = await createInvite("alice", group.id);

      await transferOwnership("alice", group.id, "bob");
      await transferOwnership("bob", group.id, "alice");

      expect(roles(group.id)).toEqual({ alice: "owner", bob: "member" });
      expect((await preview("erin", invite.token)).status).toBe(404);
      expect((await accept("erin", invite.token)).status).toBe(404);
      expect(await (await as("alice", `/groups/${group.id}/invites`)).json()).toEqual([]);
    });

    it("leaves the old owner's used invites and other groups' invites alone", async () => {
      const group = await createGroup("alice", "Friday night");
      const other = await createGroup("alice", "Work");
      const used = await createInvite("alice", group.id);
      await accept("bob", used.token);
      const elsewhere = await createInvite("alice", other.id);

      await transferOwnership("alice", group.id, "bob");

      const usedRow = groupRepository.invites.find((invite) => invite.id === used.id);
      expect(usedRow).toMatchObject({ usedBy: "bob", revokedAt: null });
      expect((await preview("erin", elsewhere.token)).status).toBe(200);
    });
  });

  describe("leaving", () => {
    it("lets a member leave, so they can no longer see the group", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");

      const response = await leave("bob", group.id);

      expect(response.status).toBe(204);
      expect(roles(group.id)).toEqual({ alice: "owner" });
      expect((await as("bob", `/groups/${group.id}`)).status).toBe(404);
      expect((await as("bob", `/groups/${group.id}/games`)).status).toBe(404);
      expect(await (await as("bob", "/groups")).json()).toEqual([]);
    });

    it("unshares the member's games from that group only, and keeps them in their library", async () => {
      const group = await createGroup("alice", "Friday night");
      const other = await createGroup("alice", "Work");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(other.id, "bob");
      const catan = groupRepository.shareGame(group.id, "bob", "Catan");
      groupRepository.shares.push({ groupId: other.id, gameId: catan.id, sharedAt: new Date() });
      groupRepository.shareGame(group.id, "alice", "Azul");

      await leave("bob", group.id);

      expect(groupRepository.shares).toEqual([
        expect.objectContaining({ groupId: other.id, gameId: catan.id }),
        expect.objectContaining({ groupId: group.id }),
      ]);
      expect(groupRepository.games.map((game) => game.name)).toEqual(["Catan", "Azul"]);
      const library = (await (await as("alice", `/groups/${group.id}/games`)).json()) as {
        name: string;
      }[];
      expect(library.map((game) => game.name)).toEqual(["Azul"]);
    });

    it("doesn't let the owner leave while the group has other members", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.shareGame(group.id, "alice", "Catan");

      const response = await leave("alice", group.id);

      expect(response.status).toBe(409);
      expect(await response.json()).toEqual(ownerMustTransfer);
      expect(roles(group.id)).toEqual({ alice: "owner", bob: "member" });
      expect(groupRepository.shares).toHaveLength(1);
    });

    it("lets the owner leave once they've handed the group over", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await transferOwnership("alice", group.id, "bob");

      expect((await leave("alice", group.id)).status).toBe(204);
      expect(roles(group.id)).toEqual({ bob: "owner" });
    });

    it("deletes the group when its owner leaves as the last member, keeping their games", async () => {
      const group = await createGroup("alice", "Friday night");
      const other = await createGroup("alice", "Work");
      groupRepository.shareGame(group.id, "alice", "Catan");
      const invite = await createInvite("alice", group.id);

      const response = await leave("alice", group.id);

      expect(response.status).toBe(204);
      expect(groupRepository.groups.map((row) => row.id)).toEqual([other.id]);
      expect(roles(group.id)).toEqual({});
      expect(groupRepository.shares).toEqual([]);
      expect(groupRepository.games.map((game) => game.name)).toEqual(["Catan"]);
      expect((await preview("bob", invite.token)).status).toBe(404);
      expect((await as("alice", `/groups/${group.id}`)).status).toBe(404);
    });

    it("hides the group from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await leave("bob", group.id);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "Not Found" });
      expect(roles(group.id)).toEqual({ alice: "owner" });
    });

    it("treats leaving twice like leaving a group you aren't in", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await leave("bob", group.id);

      expect((await leave("bob", group.id)).status).toBe(404);
    });

    it("lets someone who left rejoin with a new invite", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await leave("bob", group.id);
      const invite = await createInvite("alice", group.id);

      expect((await accept("bob", invite.token)).status).toBe(200);
      expect(roles(group.id)).toEqual({ alice: "owner", bob: "member" });
    });

    it("rejects a malformed group ID", async () => {
      expect((await leave("alice", "not-a-uuid")).status).toBe(400);
    });
  });

  describe("deleting", () => {
    it("lets the owner delete a group that has other members, so nobody can see it", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(group.id, "erin");

      const response = await deleteGroup("alice", group.id);

      expect(response.status).toBe(204);
      expect(groupRepository.groups).toEqual([]);
      expect(roles(group.id)).toEqual({});
      for (const userId of ["alice", "bob", "erin"]) {
        expect((await as(userId, `/groups/${group.id}`)).status).toBe(404);
        expect(await (await as(userId, "/groups")).json()).toEqual([]);
      }
    });

    it("removes the shared games list and invites, keeping everyone's games in their library", async () => {
      const group = await createGroup("alice", "Friday night");
      const other = await createGroup("alice", "Work");
      groupRepository.addMember(group.id, "bob");
      groupRepository.addMember(other.id, "bob");
      groupRepository.shareGame(group.id, "alice", "Azul");
      const catan = groupRepository.shareGame(group.id, "bob", "Catan");
      groupRepository.shares.push({ groupId: other.id, gameId: catan.id, sharedAt: new Date() });
      const invite = await createInvite("alice", group.id);
      const elsewhere = await createInvite("alice", other.id);

      await deleteGroup("alice", group.id);

      expect(groupRepository.games.map((game) => game.name)).toEqual(["Azul", "Catan"]);
      expect(groupRepository.shares).toEqual([
        expect.objectContaining({ groupId: other.id, gameId: catan.id }),
      ]);
      expect((await preview("dave", invite.token)).status).toBe(404);
      expect((await accept("dave", invite.token)).status).toBe(404);
      expect((await preview("dave", elsewhere.token)).status).toBe(200);
      expect(roles(other.id)).toEqual({ alice: "owner", bob: "member" });
    });

    it("doesn't let other members delete the group", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");

      const response = await deleteGroup("bob", group.id);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual(ownerRequired);
      expect(roles(group.id)).toEqual({ alice: "owner", bob: "member" });
    });

    it("lets the new owner delete the group once it's handed over, and stops the old one", async () => {
      const group = await createGroup("alice", "Friday night");
      groupRepository.addMember(group.id, "bob");
      await transferOwnership("alice", group.id, "bob");

      expect((await deleteGroup("alice", group.id)).status).toBe(403);
      expect((await deleteGroup("bob", group.id)).status).toBe(204);
      expect(groupRepository.groups).toEqual([]);
    });

    it("hides the group from users who aren't members", async () => {
      const group = await createGroup("alice", "Friday night");

      const response = await deleteGroup("bob", group.id);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "Not Found" });
      expect(roles(group.id)).toEqual({ alice: "owner" });
    });

    it("treats deleting twice like deleting a group that doesn't exist", async () => {
      const group = await createGroup("alice", "Friday night");
      await deleteGroup("alice", group.id);

      expect((await deleteGroup("alice", group.id)).status).toBe(404);
    });

    it("rejects a malformed group ID", async () => {
      expect((await deleteGroup("alice", "not-a-uuid")).status).toBe(400);
    });
  });

  describe("invites", () => {
    describe("creating", () => {
      it("lets the owner create an invite, storing only a hash of its token", async () => {
        const group = await createGroup("alice", "Friday night");

        const response = await as("alice", `/groups/${group.id}/invites`, { method: "POST" });
        const invite = (await response.json()) as { id: string; token: string };

        expect(response.status).toBe(201);
        expect(invite).toEqual({
          id: expect.any(String),
          token: expect.stringMatching(/^[\w-]{43}$/),
          createdAt: expect.any(String),
        });
        expect(groupRepository.invites).toEqual([
          expect.objectContaining({
            groupId: group.id,
            createdBy: "alice",
            tokenHash: hashInviteToken(invite.token),
          }),
        ]);
        expect(JSON.stringify(groupRepository.invites)).not.toContain(invite.token);
      });

      it("gives every invite a different token", async () => {
        const group = await createGroup("alice", "Friday night");

        const first = await createInvite("alice", group.id);
        const second = await createInvite("alice", group.id);

        expect(first.token).not.toBe(second.token);
      });

      it("doesn't let other members create invites", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "bob");

        const response = await as("bob", `/groups/${group.id}/invites`, { method: "POST" });

        expect(response.status).toBe(403);
        expect(await response.json()).toEqual(ownerRequired);
        expect(groupRepository.invites).toHaveLength(0);
      });

      it("hides the group from users who aren't members", async () => {
        const group = await createGroup("alice", "Friday night");

        const response = await as("bob", `/groups/${group.id}/invites`, { method: "POST" });

        expect(response.status).toBe(404);
        expect(groupRepository.invites).toHaveLength(0);
      });
    });

    describe("listing and revoking", () => {
      it("lists pending invites to the owner, newest first, without their tokens", async () => {
        const group = await createGroup("alice", "Friday night");
        const used = await createInvite("alice", group.id);
        const revoked = await createInvite("alice", group.id);
        const older = await createInvite("alice", group.id);
        const newer = await createInvite("alice", group.id);
        await accept("bob", used.token);
        await as("alice", `/groups/${group.id}/invites/${revoked.id}`, { method: "DELETE" });

        const response = await as("alice", `/groups/${group.id}/invites`);

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual([
          { id: newer.id, createdAt: newer.createdAt },
          { id: older.id, createdAt: older.createdAt },
        ]);
      });

      it("doesn't show invites to other members", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "bob");

        const response = await as("bob", `/groups/${group.id}/invites`);

        expect(response.status).toBe(403);
      });

      it("returns 404 to users who aren't members", async () => {
        const group = await createGroup("alice", "Friday night");

        expect((await as("bob", `/groups/${group.id}/invites`)).status).toBe(404);
      });

      it("lets the owner revoke an invite, so it can't be used", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);

        const response = await as("alice", `/groups/${group.id}/invites/${invite.id}`, {
          method: "DELETE",
        });

        expect(response.status).toBe(204);
        expect((await accept("bob", invite.token)).status).toBe(404);
      });

      it("doesn't let other members revoke invites", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "bob");
        const invite = await createInvite("alice", group.id);

        const response = await as("bob", `/groups/${group.id}/invites/${invite.id}`, {
          method: "DELETE",
        });

        expect(response.status).toBe(403);
        expect(groupRepository.invites[0]?.revokedAt).toBeNull();
      });

      it("returns 404 for an invite that's used, already revoked, or in another group", async () => {
        const group = await createGroup("alice", "Friday night");
        const otherGroup = await createGroup("alice", "Work");
        const used = await createInvite("alice", group.id);
        const revoked = await createInvite("alice", group.id);
        const elsewhere = await createInvite("alice", otherGroup.id);
        await accept("bob", used.token);
        await as("alice", `/groups/${group.id}/invites/${revoked.id}`, { method: "DELETE" });

        for (const invite of [used, revoked, elsewhere]) {
          const response = await as("alice", `/groups/${group.id}/invites/${invite.id}`, {
            method: "DELETE",
          });
          expect(response.status).toBe(404);
        }
        expect(
          groupRepository.invites.find((row) => row.id === elsewhere.id)?.revokedAt,
        ).toBeNull();
      });

      it("rejects a malformed invite ID", async () => {
        const group = await createGroup("alice", "Friday night");

        const response = await as("alice", `/groups/${group.id}/invites/nope`, {
          method: "DELETE",
        });

        expect(response.status).toBe(400);
      });
    });

    describe("using", () => {
      it("shows the group to someone with an invite before they join", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "erin");
        const invite = await createInvite("alice", group.id);

        const response = await preview("bob", invite.token);

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
          group: { id: group.id, name: "Friday night" },
          memberCount: 2,
          invitedBy: { id: "alice", username: "alice" },
          isMember: false,
        });
      });

      it("tells a member looking at an invite that they're already in the group", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);

        const response = await preview("alice", invite.token);

        expect(await response.json()).toMatchObject({ isMember: true });
      });

      it("lets a user join with an invite, after which they can see the group", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);

        const response = await accept("bob", invite.token);

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
          group: { id: group.id, name: "Friday night", role: "member" },
          joined: true,
        });
        expect((await as("bob", `/groups/${group.id}`)).status).toBe(200);
        const members = (await (await as("alice", `/groups/${group.id}/members`)).json()) as {
          username: string;
        }[];
        expect(members.map((member) => member.username)).toEqual(["alice", "bob"]);
      });

      it("only lets an invite be used once", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);
        await accept("bob", invite.token);

        const response = await accept("erin", invite.token);

        expect(response.status).toBe(404);
        expect((await as("erin", `/groups/${group.id}`)).status).toBe(404);
      });

      it("doesn't add a member twice, and leaves the invite for someone else", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "bob");
        const invite = await createInvite("alice", group.id);

        const response = await accept("bob", invite.token);

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({ group: { role: "member" }, joined: false });
        expect(groupRepository.members.filter((member) => member.userId === "bob")).toHaveLength(1);
        expect((await accept("erin", invite.token)).status).toBe(200);
      });

      it("keeps the owner's role if they use their own invite", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);

        const response = await accept("alice", invite.token);

        expect(await response.json()).toMatchObject({ group: { role: "owner" }, joined: false });
      });

      it("stops an invite working once its creator hands over ownership", async () => {
        const group = await createGroup("alice", "Friday night");
        groupRepository.addMember(group.id, "bob");
        const invite = await createInvite("alice", group.id);
        await transferOwnership("alice", group.id, "bob");

        expect((await preview("erin", invite.token)).status).toBe(404);
        expect((await accept("erin", invite.token)).status).toBe(404);
      });

      it("stops an invite working once its creator is no longer in the group", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);
        // Can't happen through the routes, which only let an owner leave by deleting the group,
        // but invites check their creator is still the owner regardless
        groupRepository.members = groupRepository.members.filter(
          (member) => member.userId !== "alice",
        );

        expect((await preview("bob", invite.token)).status).toBe(404);
        expect((await accept("bob", invite.token)).status).toBe(404);
      });

      it.each([
        ["unknown", async () => "not-a-real-token"],
        [
          "used",
          async () => {
            const group = await createGroup("alice", "Friday night");
            const invite = await createInvite("alice", group.id);
            await accept("erin", invite.token);
            return invite.token;
          },
        ],
        [
          "revoked",
          async () => {
            const group = await createGroup("alice", "Friday night");
            const invite = await createInvite("alice", group.id);
            await as("alice", `/groups/${group.id}/invites/${invite.id}`, { method: "DELETE" });
            return invite.token;
          },
        ],
      ])("gives the same error for an invite that's %s", async (_, getToken) => {
        const token = await getToken();

        for (const response of [await preview("bob", token), await accept("bob", token)]) {
          expect(response.status).toBe(404);
          expect(await response.json()).toEqual(inviteInvalid);
        }
        expect(groupRepository.members.some((member) => member.userId === "bob")).toBe(false);
      });

      it("rejects a request without a token", async () => {
        const response = await as("bob", "/invites/accept", { method: "POST", body: {} });

        expect(response.status).toBe(400);
      });

      it("requires a username first", async () => {
        const group = await createGroup("alice", "Friday night");
        const invite = await createInvite("alice", group.id);

        const response = await accept("carol", invite.token);

        expect(response.status).toBe(403);
        expect(await response.json()).toEqual(usernameRequired);
        expect(groupRepository.invites[0]?.usedAt).toBeNull();
      });
    });
  });
});
