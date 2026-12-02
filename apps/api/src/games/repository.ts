import { eq } from "drizzle-orm";

import type { DrizzleDb } from "../db/db";
import { games } from "./models";
import type { CreateGameInput, GameRow, UpdateGameInput } from "./types";

export interface GameRepository {
  getGame(gameId: string): Promise<GameRow | undefined>;
  getGameList(): Promise<GameRow[]>;
  createGame(input: CreateGameInput): Promise<GameRow>;
  updateGame(gameId: string, input: UpdateGameInput): Promise<GameRow | undefined>;
  deleteGame(gameId: string): Promise<{ id: string } | undefined>;
}

export class DrizzleGameRepository implements GameRepository {
  private readonly db: DrizzleDb;

  constructor(db: DrizzleDb) {
    this.db = db;
  }

  async getGame(gameId: string) {
    return await this.db.query.games.findFirst({
      where: eq(games.id, gameId),
    });
  }

  async getGameList() {
    return await this.db.query.games.findMany();
  }

  async createGame(input: CreateGameInput) {
    const [game] = await this.db.insert(games).values(input).returning();

    if (!game) {
      throw new Error("Insert returned no rows");
    }

    return game;
  }

  async updateGame(gameId: string, input: UpdateGameInput) {
    const [game] = await this.db.update(games).set(input).where(eq(games.id, gameId)).returning();

    return game;
  }

  async deleteGame(gameId: string) {
    const [deleted] = await this.db
      .delete(games)
      .where(eq(games.id, gameId))
      .returning({ id: games.id });

    return deleted;
  }
}
