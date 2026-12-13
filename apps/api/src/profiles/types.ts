import type { profiles } from "./models.js";

export type ProfileRow = typeof profiles.$inferSelect;

export type CreateProfileResult =
  | { status: "created"; profile: ProfileRow }
  // The username is taken by someone else, ignoring case
  | { status: "username-taken" }
  // This user already has a profile; usernames can't be changed
  | { status: "profile-exists" };
