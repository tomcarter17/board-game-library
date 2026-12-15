import { Hono } from "hono";
import { beforeEach, describe, expect, it } from "vitest";

import type { AuthVariables } from "../auth/middleware";
import type { GameRepository } from "./repository";
import { createGameRoutes } from "./routes";
import type { CreateGameInput, GameRow, UpdateGameInput } from "./types";

// Mirrors DrizzleGameRepository's scoping: a game is only visible to the user who owns it
class InMemoryGameRepository implements GameRepository {
  rows: GameRow[] = [];
  // Stand-ins for the groups tables. Groups and memberships are set up directly by tests
  groups: { id: string; name: string }[] = [];
  members: { groupId: string; userId: string }[] = [];
  shares: { groupId: string; gameId: string; sharedAt: Date }[] = [];

  addGroup(name: string, memberIds: string[]) {
    const group = { id: crypto.randomUUID(), name };
    this.groups.push(group);
    this.members.push(...memberIds.map((userId) => ({ groupId: group.id, userId })));
    return group;
  }

  private isMember(userId: string, groupId: string) {
    return this.members.some((member) => member.groupId === groupId && member.userId === userId);
  }

  private findShare(gameId: string, groupId: string) {
    return this.shares.find((share) => share.gameId === gameId && share.groupId === groupId);
  }

  private find(userId: string, gameId: string) {
    return this.rows.find((row) => row.id === gameId && row.userId === userId);
  }

  async getGame(userId: string, gameId: string) {
    return this.find(userId, gameId);
  }

  async getGameList(userId: string) {
    return this.rows.filter((row) => row.userId === userId);
  }

  async createGame(userId: string, input: CreateGameInput) {
    const now = new Date();
    const row: GameRow = {
      ...input,
      catalogId: input.catalogId ?? null,
      id: crypto.randomUUID(),
      playCount: 0,
      createdAt: now,
      updatedAt: now,
      userId,
    };
    this.rows.push(row);
    return row;
  }

  async updateGame(userId: string, gameId: string, input: UpdateGameInput) {
    const row = this.find(userId, gameId);
    if (row) Object.assign(row, input, { updatedAt: new Date() });
    return row;
  }

  async deleteGame(userId: string, gameId: string) {
    const row = this.find(userId, gameId);
    if (!row) return undefined;
    this.rows = this.rows.filter((r) => r !== row);
    // The foreign key from group_games cascades
    this.shares = this.shares.filter((share) => share.gameId !== gameId);
    return { id: row.id };
  }

  async getSharedGroups(userId: string, gameId: string) {
    if (!this.find(userId, gameId)) return undefined;

    return this.groups
      .filter((group) => this.isMember(userId, group.id))
      .flatMap((group) => {
        const share = this.findShare(gameId, group.id);
        return share ? [{ ...group, sharedAt: share.sharedAt }] : [];
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async shareGame(userId: string, gameId: string, groupId: string) {
    const group = this.groups.find((row) => row.id === groupId);
    if (!this.find(userId, gameId) || !group || !this.isMember(userId, groupId)) {
      return { status: "not-found" as const };
    }

    const existing = this.findShare(gameId, groupId);
    if (existing) {
      return {
        status: "already-shared" as const,
        group: { ...group, sharedAt: existing.sharedAt },
      };
    }

    const share = { groupId, gameId, sharedAt: new Date() };
    this.shares.push(share);
    return { status: "shared" as const, group: { ...group, sharedAt: share.sharedAt } };
  }

  async unshareGame(userId: string, gameId: string, groupId: string) {
    const share = this.findShare(gameId, groupId);
    if (!this.find(userId, gameId) || !share) return false;

    this.shares = this.shares.filter((row) => row !== share);
    return true;
  }
}

let repository: InMemoryGameRepository;
let app: Hono<{ Variables: AuthVariables }>;

// Stands in for requireAuth (tested in auth/middleware.test.ts): the caller's user ID comes from a header
const as = (userId: string, path: string, init: { method?: string; body?: unknown } = {}) =>
  app.request(path, {
    method: init.method,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    headers: { "Content-Type": "application/json", "X-Test-User": userId },
  });

const createGame = async (userId: string, name: string) => {
  const response = await as(userId, "/games", {
    method: "POST",
    body: { name, minimumPlayers: 2, maximumPlayers: 4 },
  });
  return (await response.json()) as { id: string; name: string };
};

beforeEach(() => {
  repository = new InMemoryGameRepository();
  app = new Hono<{ Variables: AuthVariables }>()
    .use(async (c, next) => {
      c.set("userId", c.req.header("X-Test-User") ?? "");
      await next();
    })
    .route("/games", createGameRoutes(repository));
});

describe("game routes", () => {
  it("sets the owner from the signed-in user, not the request body", async () => {
    const response = await as("alice", "/games", {
      method: "POST",
      body: { name: "Catan", minimumPlayers: 3, maximumPlayers: 4, userId: "mallory" },
    });

    expect(response.status).toBe(201);
    expect(repository.rows[0]?.userId).toBe("alice");
    expect(await response.json()).not.toHaveProperty("userId");
  });

  it("stores the catalog ID of a game picked from the catalog", async () => {
    const response = await as("alice", "/games", {
      method: "POST",
      body: { name: "Catan", minimumPlayers: 3, maximumPlayers: 4, catalogId: "13" },
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ name: "Catan", catalogId: "13" });
  });

  it("leaves the catalog ID empty for a game added by hand", async () => {
    const response = await as("alice", "/games", {
      method: "POST",
      body: { name: "Homebrew", minimumPlayers: 2, maximumPlayers: 4 },
    });

    expect(await response.json()).toMatchObject({ catalogId: null });
  });

  it("doesn't change a game's catalog ID on update", async () => {
    const game = await createGame("alice", "Catan");

    await as("alice", `/games/${game.id}`, {
      method: "PATCH",
      body: { name: "Catan (2nd copy)", catalogId: "13" },
    });

    expect(repository.rows[0]?.catalogId).toBeNull();
  });

  it("lists only the signed-in user's games", async () => {
    await createGame("alice", "Catan");
    await createGame("bob", "Azul");

    const response = await as("alice", "/games");
    const games = (await response.json()) as { name: string }[];

    expect(games.map((game) => game.name)).toEqual(["Catan"]);
  });

  it("returns a user's own game", async () => {
    const game = await createGame("alice", "Catan");

    expect((await as("alice", `/games/${game.id}`)).status).toBe(200);
  });

  it("hides another user's game", async () => {
    const game = await createGame("alice", "Catan");

    expect((await as("bob", `/games/${game.id}`)).status).toBe(404);
  });

  it("doesn't let a user update another user's game", async () => {
    const game = await createGame("alice", "Catan");

    const response = await as("bob", `/games/${game.id}`, {
      method: "PATCH",
      body: { name: "Renamed" },
    });

    expect(response.status).toBe(404);
    expect(repository.rows[0]?.name).toBe("Catan");
  });

  it("doesn't let a user delete another user's game", async () => {
    const game = await createGame("alice", "Catan");

    expect((await as("bob", `/games/${game.id}`, { method: "DELETE" })).status).toBe(404);
    expect(repository.rows).toHaveLength(1);
  });

  it("lets a user update and delete their own game", async () => {
    const game = await createGame("alice", "Catan");

    const updated = await as("alice", `/games/${game.id}`, {
      method: "PATCH",
      body: { name: "Catan: Seafarers" },
    });
    expect(updated.status).toBe(200);
    expect(repository.rows[0]?.name).toBe("Catan: Seafarers");

    expect((await as("alice", `/games/${game.id}`, { method: "DELETE" })).status).toBe(200);
    expect(repository.rows).toHaveLength(0);
  });

  describe("sharing with groups", () => {
    const share = (userId: string, gameId: string, groupId: string) =>
      as(userId, `/games/${gameId}/groups/${groupId}`, { method: "PUT" });

    const unshare = (userId: string, gameId: string, groupId: string) =>
      as(userId, `/games/${gameId}/groups/${groupId}`, { method: "DELETE" });

    const sharedGroupNames = async (userId: string, gameId: string) => {
      const response = await as(userId, `/games/${gameId}/groups`);
      return ((await response.json()) as { name: string }[]).map((group) => group.name);
    };

    it("lets the owner share a game with a group they belong to", async () => {
      const game = await createGame("alice", "Catan");
      const group = repository.addGroup("Friday night", ["alice", "bob"]);

      const response = await share("alice", game.id, group.id);

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({
        id: group.id,
        name: "Friday night",
        sharedAt: expect.any(String),
      });
      expect(repository.shares).toEqual([
        { groupId: group.id, gameId: game.id, sharedAt: expect.any(Date) },
      ]);
    });

    it("treats sharing an already-shared game as a success, keeping when it was first shared", async () => {
      const game = await createGame("alice", "Catan");
      const group = repository.addGroup("Friday night", ["alice"]);
      const first = (await (await share("alice", game.id, group.id)).json()) as {
        sharedAt: string;
      };

      const response = await share("alice", game.id, group.id);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ sharedAt: first.sharedAt });
      expect(repository.shares).toHaveLength(1);
    });

    it("lets the owner share a game with several groups, and lists them by name", async () => {
      const game = await createGame("alice", "Catan");
      const work = repository.addGroup("Work", ["alice"]);
      const family = repository.addGroup("Family", ["alice"]);
      repository.addGroup("Not shared", ["alice"]);

      await share("alice", game.id, work.id);
      await share("alice", game.id, family.id);

      expect(await sharedGroupNames("alice", game.id)).toEqual(["Family", "Work"]);
    });

    it("doesn't let a user share a game with a group they aren't in", async () => {
      const game = await createGame("alice", "Catan");
      const group = repository.addGroup("Bob's group", ["bob"]);

      const response = await share("alice", game.id, group.id);

      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ error: "Not Found" });
      expect(repository.shares).toHaveLength(0);
    });

    it("returns 404 for a group that doesn't exist", async () => {
      const game = await createGame("alice", "Catan");

      expect((await share("alice", game.id, crypto.randomUUID())).status).toBe(404);
    });

    it("doesn't let a member share or unshare another member's game", async () => {
      const game = await createGame("alice", "Catan");
      const group = repository.addGroup("Friday night", ["alice", "bob"]);

      expect((await share("bob", game.id, group.id)).status).toBe(404);
      expect(repository.shares).toHaveLength(0);

      await share("alice", game.id, group.id);

      expect((await unshare("bob", game.id, group.id)).status).toBe(404);
      expect((await as("bob", `/games/${game.id}/groups`)).status).toBe(404);
      expect(repository.shares).toHaveLength(1);
    });

    it("lets the owner unshare a game from one group, leaving the others", async () => {
      const game = await createGame("alice", "Catan");
      const work = repository.addGroup("Work", ["alice"]);
      const family = repository.addGroup("Family", ["alice"]);
      await share("alice", game.id, work.id);
      await share("alice", game.id, family.id);

      const response = await unshare("alice", game.id, work.id);

      expect(response.status).toBe(204);
      expect(await sharedGroupNames("alice", game.id)).toEqual(["Family"]);
    });

    it("returns 404 when unsharing a game that isn't shared with the group", async () => {
      const game = await createGame("alice", "Catan");
      const group = repository.addGroup("Friday night", ["alice"]);

      expect((await unshare("alice", game.id, group.id)).status).toBe(404);
    });

    it("unshares a game from every group when it's deleted", async () => {
      const game = await createGame("alice", "Catan");
      const other = await createGame("alice", "Azul");
      const work = repository.addGroup("Work", ["alice"]);
      const family = repository.addGroup("Family", ["alice"]);
      await share("alice", game.id, work.id);
      await share("alice", game.id, family.id);
      await share("alice", other.id, work.id);

      await as("alice", `/games/${game.id}`, { method: "DELETE" });

      expect(repository.shares).toEqual([expect.objectContaining({ gameId: other.id })]);
    });

    it.each([
      ["game", "/games/not-a-uuid/groups/00000000-0000-4000-8000-000000000000"],
      ["group", "/games/00000000-0000-4000-8000-000000000000/groups/not-a-uuid"],
    ])("rejects a malformed %s ID", async (_, path) => {
      expect((await as("alice", path, { method: "PUT" })).status).toBe(400);
    });
  });
});
