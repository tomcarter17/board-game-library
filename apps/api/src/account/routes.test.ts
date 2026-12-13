import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth/middleware";
import type { GroupRole, GroupRow } from "../groups/types";
import type { AccountRepository } from "./repository";
import { createAccountRoutes, mustTransferGroups } from "./routes";

// Mirrors DrizzleAccountRepository, with the database's cascades from users spelled out
class InMemoryAccountRepository implements AccountRepository {
  users = new Set<string>();
  // A user's sessions, sign-in details and profile all cascade from users, so a set stands in
  profiles = new Set<string>();
  games: { id: string; userId: string; name: string }[] = [];
  groups: GroupRow[] = [];
  members: { groupId: string; userId: string; role: GroupRole }[] = [];
  shares: { groupId: string; gameId: string }[] = [];

  addUser(userId: string) {
    this.users.add(userId);
    this.profiles.add(userId);
  }

  addGroup(name: string, ownerId: string, memberIds: string[] = []) {
    const now = new Date();
    const group = { id: crypto.randomUUID(), name, createdAt: now, updatedAt: now };
    this.groups.push(group);
    this.members.push({ groupId: group.id, userId: ownerId, role: "owner" });
    for (const userId of memberIds) {
      this.members.push({ groupId: group.id, userId, role: "member" });
    }
    return group;
  }

  shareGame(groupId: string, userId: string, name: string) {
    const game = { id: crypto.randomUUID(), userId, name };
    this.games.push(game);
    this.shares.push({ groupId, gameId: game.id });
    return game;
  }

  private deleteGroups(groupIds: Set<string>) {
    this.groups = this.groups.filter((group) => !groupIds.has(group.id));
    this.members = this.members.filter((member) => !groupIds.has(member.groupId));
    this.shares = this.shares.filter((share) => !groupIds.has(share.groupId));
  }

  async deleteAccount(userId: string) {
    const ownedIds = new Set(
      this.members
        .filter((member) => member.userId === userId && member.role === "owner")
        .map((member) => member.groupId),
    );
    const withMembers = this.groups
      .filter(
        (group) =>
          ownedIds.has(group.id) &&
          this.members.filter((member) => member.groupId === group.id).length > 1,
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    if (withMembers.length > 0) {
      return { status: "owns-groups-with-members" as const, groups: withMembers };
    }

    this.deleteGroups(ownedIds);
    // Stands in for the cascades from users
    const gameIds = new Set(
      this.games.filter((game) => game.userId === userId).map((game) => game.id),
    );
    this.games = this.games.filter((game) => game.userId !== userId);
    this.shares = this.shares.filter((share) => !gameIds.has(share.gameId));
    this.members = this.members.filter((member) => member.userId !== userId);
    this.profiles.delete(userId);
    this.users.delete(userId);
    return { status: "deleted" as const };
  }
}

let repository: InMemoryAccountRepository;
let app: Hono<{ Variables: AuthVariables }>;

// Stands in for requireSession (tested in auth/middleware.test.ts): the caller's user ID comes from
// a header, and like a real session it stops working once the user is gone
const deleteAccount = (userId: string) =>
  app.request("/account", { method: "DELETE", headers: { "X-Test-User": userId } });

beforeEach(() => {
  repository = new InMemoryAccountRepository();
  for (const userId of ["alice", "bob", "erin"]) {
    repository.addUser(userId);
  }
  app = new Hono<{ Variables: AuthVariables }>()
    .use(async (c, next) => {
      const userId = c.req.header("X-Test-User") ?? "";
      if (!repository.users.has(userId)) {
        return c.json({ error: "Unauthorized" }, 401);
      }
      c.set("userId", userId);
      await next();
    })
    .route("/account", createAccountRoutes(repository));
});

describe("deleting an account", () => {
  it("deletes the user and their profile, after which they can't make requests", async () => {
    const response = await deleteAccount("alice");

    expect(response.status).toBe(204);
    expect(repository.users.has("alice")).toBe(false);
    expect(repository.profiles.has("alice")).toBe(false);
    expect((await deleteAccount("alice")).status).toBe(401);
  });

  it("works for someone who never chose a username", async () => {
    repository.users.add("newcomer");

    expect((await deleteAccount("newcomer")).status).toBe(204);
    expect(repository.users.has("newcomer")).toBe(false);
  });

  it("deletes their games, unsharing them from every group, and leaves other games alone", async () => {
    const group = repository.addGroup("Friday night", "bob", ["alice"]);
    const other = repository.addGroup("Work", "erin", ["alice"]);
    const catan = repository.shareGame(group.id, "alice", "Catan");
    repository.shares.push({ groupId: other.id, gameId: catan.id });
    repository.shareGame(group.id, "bob", "Azul");

    await deleteAccount("alice");

    expect(repository.games.map((game) => game.name)).toEqual(["Azul"]);
    expect(repository.shares).toEqual([expect.objectContaining({ groupId: group.id })]);
  });

  it("removes them from every group they're a member of", async () => {
    const group = repository.addGroup("Friday night", "bob", ["alice", "erin"]);
    const other = repository.addGroup("Work", "erin", ["alice"]);

    await deleteAccount("alice");

    expect(repository.members).toEqual([
      { groupId: group.id, userId: "bob", role: "owner" },
      { groupId: group.id, userId: "erin", role: "member" },
      { groupId: other.id, userId: "erin", role: "owner" },
    ]);
  });

  it("deletes groups they own as the only member", async () => {
    const solo = repository.addGroup("Just me", "alice");
    repository.shareGame(solo.id, "alice", "Catan");
    const other = repository.addGroup("Work", "bob", ["alice"]);

    expect((await deleteAccount("alice")).status).toBe(204);
    expect(repository.groups.map((group) => group.id)).toEqual([other.id]);
    expect(repository.shares).toEqual([]);
  });

  it("is blocked while they own a group with other members, listing those groups by name", async () => {
    const solo = repository.addGroup("Just me", "alice");
    const work = repository.addGroup("Work", "alice", ["erin"]);
    const friday = repository.addGroup("Friday night", "alice", ["bob"]);
    repository.addGroup("Bob's group", "bob", ["alice"]);
    repository.shareGame(friday.id, "alice", "Catan");

    const response = await deleteAccount("alice");

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      ...mustTransferGroups,
      groups: [
        { id: friday.id, name: "Friday night" },
        { id: work.id, name: "Work" },
      ],
    });
    // Nothing changed, including the group they own alone
    expect(repository.users.has("alice")).toBe(true);
    expect(repository.profiles.has("alice")).toBe(true);
    expect(repository.groups.map((group) => group.id)).toContain(solo.id);
    expect(repository.games).toHaveLength(1);
    expect(repository.members.filter((member) => member.userId === "alice")).toHaveLength(4);
  });

  it("goes through once they've handed over the groups that have other members", async () => {
    const friday = repository.addGroup("Friday night", "alice", ["bob"]);
    expect((await deleteAccount("alice")).status).toBe(409);

    // Stands in for transferring ownership, tested in groups/routes.test.ts
    for (const member of repository.members) {
      member.role = member.userId === "bob" ? "owner" : "member";
    }

    expect((await deleteAccount("alice")).status).toBe(204);
    expect(repository.members).toEqual([{ groupId: friday.id, userId: "bob", role: "owner" }]);
  });

  it("doesn't touch other users' accounts", async () => {
    await deleteAccount("alice");

    expect([...repository.users]).toEqual(["bob", "erin"]);
    expect([...repository.profiles]).toEqual(["bob", "erin"]);
  });
});
