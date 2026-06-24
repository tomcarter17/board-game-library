import type { QueryKey } from "@tanstack/react-query";

export const QUERY_KEYS: Record<string, QueryKey> = {
  GAMES: ["games"],
  GAME_DETAIL: ["game-detail"],
} as const;
