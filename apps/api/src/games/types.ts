import type { games } from "./models";

type OmittedGameInputFields = "createdAt" | "id" | "updatedAt" | "playCount";
export type GameRow = typeof games.$inferSelect;
export type CreateGameInput = Omit<typeof games.$inferInsert, OmittedGameInputFields>;
export type UpdateGameInput = Partial<Omit<typeof games.$inferInsert, OmittedGameInputFields>>;
