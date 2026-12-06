import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const games = pgTable(
  "games",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    maximumPlayers: integer("maximum_players").notNull(),
    minimumPlayers: integer("minimum_players").notNull(),
    name: text("name").notNull(),
    playCount: integer("play_count").default(0).notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    // Neon Auth user ID of the game's owner (neon_auth.user.id). Not a foreign key, since that
    // table is managed by Neon Auth
    userId: text("user_id").notNull(),
  },
  (table) => [index("games_user_id_idx").on(table.userId)],
);
