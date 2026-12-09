import * as z from "zod";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;

// ASCII only, so nobody can register a lookalike of someone else's name (e.g. Cyrillic "а").
// Mirrored by the profiles_username_format check constraint in models.ts
const USERNAME_PATTERN = /^[A-Za-z0-9_-]+$/;

export const usernameSchema = z
  .string()
  .min(USERNAME_MIN_LENGTH, `Must be at least ${USERNAME_MIN_LENGTH} characters`)
  .max(USERNAME_MAX_LENGTH, `Must be at most ${USERNAME_MAX_LENGTH} characters`)
  .regex(USERNAME_PATTERN, "Use only letters A to Z, numbers, _ and -");

/** Request body for choosing a username. */
export const createProfileSchema = z.object({ username: usernameSchema });

/** Query string for checking whether a username is free. */
export const usernameAvailabilityQuerySchema = z.object({ username: usernameSchema });

export type CreateProfileRequest = z.infer<typeof createProfileSchema>;
