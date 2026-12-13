import { and, asc, eq } from "drizzle-orm";

import type { DrizzleDb } from "../db/db.js";
import { groupGames, groupMembers, groups } from "../groups/models.js";
import { games } from "./models.js";
import type {
  CreateGameInput,
  GameRow,
  SharedGroupRow,
  ShareGameResult,
  UpdateGameInput,
} from "./types.js";

// Every method is scoped to one user: games owned by anyone else behave as if they don't exist
export interface GameRepository {
  getGame(userId: string, gameId: string): Promise<GameRow | undefined>;
  getGameList(userId: string): Promise<GameRow[]>;
  createGame(userId: string, input: CreateGameInput): Promise<GameRow>;
  updateGame(userId: string, gameId: string, input: UpdateGameInput): Promise<GameRow | undefined>;
  // Deleting a game also unshares it from every group (a cascading foreign key on group_games)
  deleteGame(userId: string, gameId: string): Promise<{ id: string } | undefined>;

  // Sharing with groups. Only the game's owner can share it, and only with groups they belong to

  // The groups the user belongs to that the game is shared with, by name. Undefined if the user
  // doesn't own the game
  getSharedGroups(userId: string, gameId: string): Promise<SharedGroupRow[] | undefined>;
  shareGame(userId: string, gameId: string, groupId: string): Promise<ShareGameResult>;
  // False if the user doesn't own the game, or it isn't shared with the group
  unshareGame(userId: string, gameId: string, groupId: string): Promise<boolean>;
}

const ownedGame = (userId: string, gameId: string) =>
  and(eq(games.id, gameId), eq(games.userId, userId));

const isMember = (userId: string) =>
  and(eq(groupMembers.groupId, groups.id), eq(groupMembers.userId, userId));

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

  async getSharedGroups(userId: string, gameId: string) {
    if (!(await this.getGame(userId, gameId))) {
      return undefined;
    }

    return await this.db
      .select({ id: groups.id, name: groups.name, sharedAt: groupGames.sharedAt })
      .from(groupGames)
      .innerJoin(groups, eq(groups.id, groupGames.groupId))
      .innerJoin(groupMembers, isMember(userId))
      .where(eq(groupGames.gameId, gameId))
      .orderBy(asc(groups.name), asc(groups.id));
  }

  async shareGame(userId: string, gameId: string, groupId: string): Promise<ShareGameResult> {
    if (!(await this.getGame(userId, gameId))) {
      return { status: "not-found" };
    }

    const [group] = await this.db
      .select({ id: groups.id, name: groups.name })
      .from(groups)
      .innerJoin(groupMembers, isMember(userId))
      .where(eq(groups.id, groupId));

    if (!group) {
      return { status: "not-found" };
    }

    const [shared] = await this.db
      .insert(groupGames)
      .values({ groupId, gameId })
      .onConflictDoNothing()
      .returning({ sharedAt: groupGames.sharedAt });

    if (shared) {
      return { status: "shared", group: { ...group, sharedAt: shared.sharedAt } };
    }

    const [existing] = await this.db
      .select({ sharedAt: groupGames.sharedAt })
      .from(groupGames)
      .where(and(eq(groupGames.groupId, groupId), eq(groupGames.gameId, gameId)));

    if (!existing) {
      throw new Error("Share conflicted but wasn't found");
    }

    return { status: "already-shared", group: { ...group, sharedAt: existing.sharedAt } };
  }

  async unshareGame(userId: string, gameId: string, groupId: string) {
    if (!(await this.getGame(userId, gameId))) {
      return false;
    }

    const removed = await this.db
      .delete(groupGames)
      .where(and(eq(groupGames.groupId, groupId), eq(groupGames.gameId, gameId)))
      .returning({ gameId: groupGames.gameId });

    return removed.length > 0;
  }
}
