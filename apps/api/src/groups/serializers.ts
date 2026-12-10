import type { GroupRole, MemberGroupRow } from "./types";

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
