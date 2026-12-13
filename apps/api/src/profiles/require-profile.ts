import { createMiddleware } from "hono/factory";

import type { AuthVariables } from "../auth/middleware.js";
import type { ProfileRepository } from "./repository.js";
import type { ProfileRow } from "./types.js";

export interface ProfileVariables extends AuthVariables {
  profile: ProfileRow;
}

// Clients check `code` to send the user to choose a username
export const usernameRequired = {
  error: "Choose a username first",
  code: "USERNAME_REQUIRED",
} as const;

// For features that show users to each other (groups onwards): rejects signed-in users who haven't
// chosen a username yet. Must run after requireAuth
export function requireProfile(profileRepository: ProfileRepository) {
  return createMiddleware<{ Variables: ProfileVariables }>(async (c, next) => {
    const profile = await profileRepository.getProfile(c.var.userId);

    if (!profile) {
      return c.json(usernameRequired, 403);
    }

    c.set("profile", profile);

    await next();
  });
}
