import type { ProfileRow } from "../profiles/types";
import type { groupMembers, groups } from "./models";

export type GroupRow = typeof groups.$inferSelect;
export type GroupRole = (typeof groupMembers.$inferSelect)["role"];

// A group as seen by one of its members, with that member's role in it
export type MemberGroupRow = GroupRow & { role: GroupRole };

export type CreateGroupInput = Pick<typeof groups.$inferInsert, "name">;

// One member of a group, with the profile other members see them by
export type GroupMemberRow = {
  profile: ProfileRow;
  role: GroupRole;
  joinedAt: Date;
};
