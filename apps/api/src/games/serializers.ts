import type { GameRow, SharedGroupRow } from "./types";

/** A game as sent over HTTP (dates serialised as ISO strings). RPC clients infer this type. */
export type GameResponse = {
  id: string;
  // The game's ID in the game catalog, or null if it was added by hand
  catalogId: string | null;
  name: string;
  minimumPlayers: number;
  maximumPlayers: number;
  playCount: number;
  createdAt: string;
  updatedAt: string;
};

/**
 * Converts a database row into the shape the API promises.
 * If the table and the response drift apart, this stops compiling.
 */
export function toGameResponse(row: GameRow): GameResponse {
  return {
    id: row.id,
    catalogId: row.catalogId,
    name: row.name,
    minimumPlayers: row.minimumPlayers,
    maximumPlayers: row.maximumPlayers,
    playCount: row.playCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** A group a game is shared with, as the game's owner sees it. */
export type SharedGroupResponse = {
  id: string;
  name: string;
  sharedAt: string;
};

export function toSharedGroupResponse(row: SharedGroupRow): SharedGroupResponse {
  return {
    id: row.id,
    name: row.name,
    sharedAt: row.sharedAt.toISOString(),
  };
}
