import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { users } from "../auth/models";

export const games = pgTable(
  "games",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // The game's ID in the game catalog (src/catalog), when it was added from there. Several
    // users' copies of the same game share it
    catalogId: text("catalog_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    maximumPlayers: integer("maximum_players").notNull(),
    minimumPlayers: integer("minimum_players").notNull(),
    name: text("name").notNull(),
    playCount: integer("play_count").default(0).notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    // The game's owner
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("games_user_id_idx").on(table.userId)],
);
