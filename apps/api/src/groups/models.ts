import { sql } from "drizzle-orm";
import {
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { profiles } from "../profiles/models";

export const groupRole = pgEnum("group_role", ["owner", "member"]);

export const groups = pgTable("groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    // Members are shown to each other by username, so only users with a profile can join
    userId: text("user_id")
      .notNull()
      .references(() => profiles.userId, { onDelete: "cascade" }),
    role: groupRole("role").notNull(),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.groupId, table.userId] }),
    // Listing a user's groups looks up by user; the primary key already covers lookups by group
    index("group_members_user_id_idx").on(table.userId),
    // A group has at most one owner. Creating a group adds its owner in the same transaction, so
    // every group has exactly one
    uniqueIndex("group_members_one_owner_idx")
      .on(table.groupId)
      .where(sql`${table.role} = 'owner'`),
  ],
);
