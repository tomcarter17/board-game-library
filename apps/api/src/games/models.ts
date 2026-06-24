import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { v4 as uuidv4 } from "uuid";

export const games = pgTable("games", {
  id: uuid("id")
    .primaryKey()
    .$default(() => uuidv4()),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  maximumPlayers: integer("maximum_players").notNull(),
  minimumPlayers: integer("minimum_players").notNull(),
  name: text("name").notNull(),
  playCount: integer("play_count").default(0).notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});
