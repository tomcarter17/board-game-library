import type { QueryKey } from "@tanstack/react-query";

export const QUERY_KEYS = {
  GAMES: ["games"],
  GAME_DETAIL: ["game-detail"],
  GROUPS: ["groups"],
  GROUP_DETAIL: ["group-detail"],
  GROUP_MEMBERS: ["group-members"],
  GROUP_INVITES: ["group-invites"],
  INVITE_PREVIEW: ["invite-preview"],
  PROFILE: ["profile"],
} as const satisfies Record<string, QueryKey>;
