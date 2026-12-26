import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  usernameSchema,
} from "@board-game-library/api/profile-schemas";

// The username form's rules and messages, the same in both apps

export { USERNAME_MAX_LENGTH, usernameSchema };

// Wait for a pause in typing before asking the API whether a username is free
export const AVAILABILITY_DEBOUNCE_MS = 400;

export const USERNAME_MESSAGES = {
  RULES: `${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} letters, numbers, _ or -. You can't change it later.`,
  CHECKING: "Checking…",
  AVAILABLE: "Username available",
  TAKEN: "That username is taken",
  UNEXPECTED: "Something went wrong. Please try again.",
} as const;
