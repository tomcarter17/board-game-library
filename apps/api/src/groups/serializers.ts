import { type PublicUserResponse, toPublicUserResponse } from "../profiles/serializers.js";
import type {
  AcceptInviteResult,
  GroupGameRow,
  GroupInviteRow,
  GroupMemberRow,
  GroupRole,
  InvitePreviewRow,
  MemberGroupRow,
} from "./types.js";

/** A group as sent over HTTP to one of its members. RPC clients infer this type. */
export type GroupResponse = {
  id: string;
  name: string;
  // The requesting user's role in the group
  role: GroupRole;
  createdAt: string;
  updatedAt: string;
};

// Picks fields explicitly, so adding a column never leaks it into responses
export function toGroupResponse(row: MemberGroupRow): GroupResponse {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** One member of a group, as shown to the group's other members. */
export type GroupMemberResponse = PublicUserResponse & {
  role: GroupRole;
  joinedAt: string;
};

export function toGroupMemberResponse(row: GroupMemberRow): GroupMemberResponse {
  return {
    ...toPublicUserResponse(row.profile),
    role: row.role,
    joinedAt: row.joinedAt.toISOString(),
  };
}

/** A game in a group's library, as shown to the group's members. */
export type GroupGameResponse = {
  id: string;
  name: string;
  minimumPlayers: number;
  maximumPlayers: number;
  owner: PublicUserResponse;
  sharedAt: string;
};

// Picks fields explicitly: the owner's own details (such as play counts) stay private to them
export function toGroupGameResponse(row: GroupGameRow): GroupGameResponse {
  return {
    id: row.game.id,
    name: row.game.name,
    minimumPlayers: row.game.minimumPlayers,
    maximumPlayers: row.game.maximumPlayers,
    owner: toPublicUserResponse(row.owner),
    sharedAt: row.sharedAt.toISOString(),
  };
}

/** A pending invite, as listed to the group's owner. The token is only sent once, on creation. */
export type GroupInviteResponse = {
  id: string;
  createdAt: string;
};

export type CreatedGroupInviteResponse = GroupInviteResponse & {
  // Goes in the invite link. Not stored, so it can't be shown again
  token: string;
};

export function toGroupInviteResponse(row: GroupInviteRow): GroupInviteResponse {
  return {
    id: row.id,
    createdAt: row.createdAt.toISOString(),
  };
}

/** What someone with an invite link sees before joining. They may not be a member yet. */
export type InvitePreviewResponse = {
  group: { id: string; name: string };
  memberCount: number;
  invitedBy: PublicUserResponse;
  // Whether the requesting user is already in the group
  isMember: boolean;
};

export function toInvitePreviewResponse(row: InvitePreviewRow): InvitePreviewResponse {
  return {
    group: { id: row.group.id, name: row.group.name },
    memberCount: row.memberCount,
    invitedBy: toPublicUserResponse(row.invitedBy),
    isMember: row.isMember,
  };
}

export type AcceptInviteResponse = {
  group: GroupResponse;
  // False if the user was already a member
  joined: boolean;
};

export function toAcceptInviteResponse(result: AcceptInviteResult): AcceptInviteResponse {
  return { group: toGroupResponse(result.group), joined: result.joined };
}
