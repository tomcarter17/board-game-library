import type { GroupRow } from "../groups/types.js";
import type { games } from "./models.js";

// userId is set from the auth token, never from the request
type OmittedGameInputFields = "createdAt" | "id" | "updatedAt" | "playCount" | "userId";
export type GameRow = typeof games.$inferSelect;
export type CreateGameInput = Omit<typeof games.$inferInsert, OmittedGameInputFields>;
export type UpdateGameInput = Partial<Omit<typeof games.$inferInsert, OmittedGameInputFields>>;

// A group the game is shared with, as its owner sees it
export type SharedGroupRow = Pick<GroupRow, "id" | "name"> & { sharedAt: Date };

export type ShareGameResult =
  | { status: "shared" | "already-shared"; group: SharedGroupRow }
  // The user doesn't own the game, or isn't a member of the group
  | { status: "not-found" };
