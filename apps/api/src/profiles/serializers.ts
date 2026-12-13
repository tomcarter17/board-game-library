import type { ProfileRow } from "./types.js";

/** The signed-in user's own profile. */
export type ProfileResponse = {
  username: string;
  createdAt: string;
};

/**
 * Another user, as anyone else may see them. Use this everywhere one user is shown to another
 * (group members, game owners, players) so private details such as email can't leak.
 */
export type PublicUserResponse = {
  id: string;
  username: string;
};

export function toProfileResponse(row: ProfileRow): ProfileResponse {
  return {
    username: row.username,
    createdAt: row.createdAt.toISOString(),
  };
}

// Picks fields explicitly: never spread a user or profile row into a response
export function toPublicUserResponse(row: ProfileRow): PublicUserResponse {
  return {
    id: row.userId,
    username: row.username,
  };
}
