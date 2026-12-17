import type { QueryKey } from "@tanstack/react-query";

export const QUERY_KEYS = {
  CATALOG_SEARCH: ["catalog-search"],
  CATALOG_GAME: ["catalog-game"],
  GAMES: ["games"],
  GAME_DETAIL: ["game-detail"],
  GAME_SHARED_GROUPS: ["game-shared-groups"],
  GROUPS: ["groups"],
  GROUP_DETAIL: ["group-detail"],
  GROUP_MEMBERS: ["group-members"],
  GROUP_GAMES: ["group-games"],
  GROUP_INVITES: ["group-invites"],
  INVITE_PREVIEW: ["invite-preview"],
  PROFILE: ["profile"],
} as const satisfies Record<string, QueryKey>;
