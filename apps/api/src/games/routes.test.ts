import { beforeEach, describe, expect, it } from "bun:test";

import { Hono } from "hono";

import type { AuthVariables } from "../auth";
import type { GameRepository } from "./repository";
import { createGameRoutes } from "./routes";
import type { CreateGameInput, GameRow, UpdateGameInput } from "./types";

// Mirrors DrizzleGameRepository's scoping: a game is only visible to the user who owns it
class InMemoryGameRepository implements GameRepository {
  rows: GameRow[] = [];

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
    return { id: row.id };
  }
}

let repository: InMemoryGameRepository;
let app: Hono<{ Variables: AuthVariables }>;

// Stands in for requireAuth (tested in auth.test.ts): the caller's user ID comes from a header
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
});
