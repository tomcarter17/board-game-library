import { eq } from "drizzle-orm";

import type { DrizzleDb } from "../db/db";
import { games } from "./models";
import type { CreateGameInput, Game, UpdateGameInput } from "./types";

abstract class BaseGameRepository {
  abstract getGame(gameId: string): Promise<Game | undefined>;
  abstract getGameList(): Promise<Game[]>;
  abstract createGame(input: CreateGameInput): Promise<Game>;
  abstract updateGame(gameId: string, input: UpdateGameInput): Promise<Game | undefined>;
  abstract deleteGame(gameId: string): Promise<{ id: string } | undefined>;
}

export class GameRepository implements BaseGameRepository {
  db: DrizzleDb;

  constructor(_db: DrizzleDb) {
    this.db = _db;
  }

  async getGame(id: string) {
    return await this.db.query.games.findFirst({
      where: eq(games.id, id),
    });
  }

  async getGameList() {
    return await this.db.query.games.findMany();
  }

  async createGame(input: CreateGameInput) {
    return await this.db
      .insert(games)
      .values(input)
      .returning()
      .then(([game]) => {
        if (!game) {
          throw new Error("Insert returned no rows");
        }
        return game;
      });
  }

  async updateGame(gameId: string, values: UpdateGameInput) {
    return await this.db
      .update(games)
      .set(values)
      .where(eq(games.id, gameId))
      .returning()
      .then(([row]) => row);
  }

  async deleteGame(gameId: string) {
    return await this.db
      .delete(games)
      .where(eq(games.id, gameId))
      .returning({ id: games.id })
      .then(([row]) => row);
  }
}
