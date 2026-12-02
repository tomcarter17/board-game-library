import type { Game } from "@board-game-library/contracts";

import type { GameRow } from "./types";

/**
 * Converts a database row into the shape the API contract promises.
 * If the table and the contract drift apart, this stops compiling.
 */
export function toGameResponse(row: GameRow): Game {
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
