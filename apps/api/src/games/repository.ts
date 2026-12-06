import { and, eq } from "drizzle-orm";

import type { DrizzleDb } from "../db/db";
import { games } from "./models";
import type { CreateGameInput, GameRow, UpdateGameInput } from "./types";

// Every method is scoped to one user: games owned by anyone else behave as if they don't exist
export interface GameRepository {
  getGame(userId: string, gameId: string): Promise<GameRow | undefined>;
  getGameList(userId: string): Promise<GameRow[]>;
  createGame(userId: string, input: CreateGameInput): Promise<GameRow>;
  updateGame(userId: string, gameId: string, input: UpdateGameInput): Promise<GameRow | undefined>;
  deleteGame(userId: string, gameId: string): Promise<{ id: string } | undefined>;
}

const ownedGame = (userId: string, gameId: string) =>
  and(eq(games.id, gameId), eq(games.userId, userId));

export class DrizzleGameRepository implements GameRepository {
  private readonly db: DrizzleDb;

  constructor(db: DrizzleDb) {
    this.db = db;
  }

  async getGame(userId: string, gameId: string) {
    return await this.db.query.games.findFirst({
      where: ownedGame(userId, gameId),
    });
  }

  async getGameList(userId: string) {
    return await this.db.query.games.findMany({
      where: eq(games.userId, userId),
    });
  }

  async createGame(userId: string, input: CreateGameInput) {
    const [game] = await this.db
      .insert(games)
      .values({ ...input, userId })
      .returning();

    if (!game) {
      throw new Error("Insert returned no rows");
    }

    return game;
  }

  async updateGame(userId: string, gameId: string, input: UpdateGameInput) {
    const [game] = await this.db
      .update(games)
      .set(input)
      .where(ownedGame(userId, gameId))
      .returning();

    return game;
  }

  async deleteGame(userId: string, gameId: string) {
    const [deleted] = await this.db
      .delete(games)
      .where(ownedGame(userId, gameId))
      .returning({ id: games.id });

    return deleted;
  }
}
