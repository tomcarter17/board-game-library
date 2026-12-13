import type { GameRow } from "../games/types";
import type { ProfileRow } from "../profiles/types";
import type { groupInvites, groupMembers, groups } from "./models";

export type GroupRow = typeof groups.$inferSelect;
export type GroupRole = (typeof groupMembers.$inferSelect)["role"];

// A group as seen by one of its members, with that member's role in it
export type MemberGroupRow = GroupRow & { role: GroupRole };

export type CreateGroupInput = Pick<typeof groups.$inferInsert, "name">;

export type RenameGroupInput = Pick<typeof groups.$inferInsert, "name">;

// One member of a group, with the profile other members see them by
export type GroupMemberRow = {
  profile: ProfileRow;
  role: GroupRole;
  joinedAt: Date;
};

export type GroupInviteRow = typeof groupInvites.$inferSelect;

// What someone holding an invite link sees before joining
export type InvitePreviewRow = {
  group: GroupRow;
  memberCount: number;
  invitedBy: ProfileRow;
  // Whether the user looking at the invite is already in the group
  isMember: boolean;
};

export type AcceptInviteResult = {
  group: MemberGroupRow;
  // False if the user was already a member, in which case the invite is left unused
  joined: boolean;
};

// A game in a group's library, with the member who owns it
export type GroupGameRow = {
  game: GameRow;
  owner: ProfileRow;
  sharedAt: Date;
};

// Why a transfer didn't happen: the caller isn't the group's owner, or the new owner isn't a member
export type TransferOwnershipResult = "transferred" | "not-owner" | "not-member";

// What leaving did: the sole owner leaving deletes the group. Otherwise why nothing changed: the user
// isn't a member, or they're the owner of a group that still has other members
export type LeaveGroupResult = "left" | "deleted-group" | "not-member" | "owner-with-members";

// Why a group wasn't deleted: the caller isn't its owner (any more)
export type DeleteGroupResult = "deleted" | "not-owner";
