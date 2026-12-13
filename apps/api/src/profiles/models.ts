import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

import { users } from "../auth/models.js";

export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    // Stored as the user typed it; uniqueness ignores case (see the index below)
    username: text("username").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("profiles_username_lower_idx").on(sql`lower(${table.username})`),
    // Mirrors USERNAME_PATTERN in schemas.ts, so bad usernames can't get in another way
    check("profiles_username_format", sql`${table.username} ~ '^[A-Za-z0-9_-]{3,20}$'`),
  ],
);
