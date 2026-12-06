import type { games } from "./models";

// userId is set from the auth token, never from the request
type OmittedGameInputFields = "createdAt" | "id" | "updatedAt" | "playCount" | "userId";
export type GameRow = typeof games.$inferSelect;
export type CreateGameInput = Omit<typeof games.$inferInsert, OmittedGameInputFields>;
export type UpdateGameInput = Partial<Omit<typeof games.$inferInsert, OmittedGameInputFields>>;
