import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import type { AuthVariables } from "../auth/middleware.js";
import type { ProfileRepository } from "./repository.js";
import { createProfileSchema, usernameAvailabilityQuerySchema } from "./schemas.js";
import { toProfileResponse } from "./serializers.js";

// Expects requireAuth to have run, so every request has the signed-in user's ID
export function createProfileRoutes(profileRepository: ProfileRepository) {
  return new Hono<{ Variables: AuthVariables }>()
    .get("/", async (c) => {
      const profile = await profileRepository.getProfile(c.var.userId);

      if (!profile) {
        return c.json({ error: "Not Found" }, 404);
      }

      return c.json(toProfileResponse(profile));
    })
    .post("/", zValidator("json", createProfileSchema), async (c) => {
      const result = await profileRepository.createProfile(
        c.var.userId,
        c.req.valid("json").username,
      );

      switch (result.status) {
        case "created":
          return c.json(toProfileResponse(result.profile), 201);
        case "username-taken":
          return c.json({ error: "Username taken" }, 409);
        case "profile-exists":
          return c.json({ error: "Username already chosen" }, 409);
      }
    })
    .get(
      "/username-availability",
      zValidator("query", usernameAvailabilityQuerySchema),
      async (c) => {
        const { username } = c.req.valid("query");

        return c.json({
          username,
          available: await profileRepository.isUsernameAvailable(username),
        });
      },
    );
}
