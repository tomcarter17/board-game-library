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

import { games } from "../games/models.js";
import { profiles } from "../profiles/models.js";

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

// One-time links that let someone join a group without the owner's further approval. The link
// carries a random token; only its SHA-256 hash is stored, so a database leak can't be used to join
export const groupInvites = pgTable(
  "group_invites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    // Invites stop working once their creator is no longer the group's owner (see the repository)
    createdBy: text("created_by")
      .notNull()
      .references(() => profiles.userId, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    revokedAt: timestamp("revoked_at"),
    // Set together when someone joins with the invite. Each invite can be used once
    usedBy: text("used_by").references(() => profiles.userId, { onDelete: "set null" }),
    usedAt: timestamp("used_at"),
  },
  (table) => [index("group_invites_group_id_idx").on(table.groupId)],
);

// Games their owners have shared with a group. Only a game's owner (games.user_id) shares or
// unshares it, and only with groups they belong to. A group's library is every game shared with it
export const groupGames = pgTable(
  "group_games",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    // Deleting a game unshares it from every group
    gameId: uuid("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    sharedAt: timestamp("shared_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.groupId, table.gameId] }),
    // Listing the groups a game is shared with looks up by game; the primary key covers lookups by group
    index("group_games_game_id_idx").on(table.gameId),
  ],
);
