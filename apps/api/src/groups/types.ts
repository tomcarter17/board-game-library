import type { groupMembers, groups } from "./models";

export type GroupRow = typeof groups.$inferSelect;
export type GroupRole = (typeof groupMembers.$inferSelect)["role"];

// A group as seen by one of its members, with that member's role in it
export type MemberGroupRow = GroupRow & { role: GroupRole };

export type CreateGroupInput = Pick<typeof groups.$inferInsert, "name">;
