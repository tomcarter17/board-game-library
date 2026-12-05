import type { GameRow } from "./types";

/** A game as sent over HTTP (dates serialised as ISO strings). RPC clients infer this type. */
export type GameResponse = {
  id: string;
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
    name: row.name,
    minimumPlayers: row.minimumPlayers,
    maximumPlayers: row.maximumPlayers,
    playCount: row.playCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
