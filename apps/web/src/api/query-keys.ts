import type { QueryKey } from "@tanstack/react-query";

export const QUERY_KEYS = {
  GAMES: ["games"],
  GAME_DETAIL: ["game-detail"],
  PROFILE: ["profile"],
} as const satisfies Record<string, QueryKey>;
