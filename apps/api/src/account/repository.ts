import { asc, count, eq, inArray } from "drizzle-orm";

import { users } from "../auth/models";
import type { DrizzleDb } from "../db/db";
import { groupMembers, groups } from "../groups/models";
import type { DeleteAccountResult } from "./types";

export interface AccountRepository {
  // Permanently deletes the user and everything that's theirs: sign-in details, sessions, profile,
  // games (unsharing them everywhere), group memberships and invites they created. Groups they own
  // as the only member are deleted too. Nothing changes while they own a group with other members
  deleteAccount(userId: string): Promise<DeleteAccountResult>;
}

export class DrizzleAccountRepository implements AccountRepository {
  private readonly db: DrizzleDb;

  constructor(db: DrizzleDb) {
    this.db = db;
  }

  // One transaction, so a group is never left without an owner, and the account either goes
  // completely or not at all
  async deleteAccount(userId: string) {
    return await this.db.transaction(async (tx): Promise<DeleteAccountResult> => {
      // Locks every membership, so ownership can't be handed to the user while this runs.
      // transferOwnership locks the new owner's row too
      const memberships = await tx
        .select({ groupId: groupMembers.groupId, role: groupMembers.role })
        .from(groupMembers)
        .where(eq(groupMembers.userId, userId))
        .for("update");
      const ownedIds = memberships
        .filter((membership) => membership.role === "owner")
        .map((membership) => membership.groupId);

      if (ownedIds.length > 0) {
        // Locks the groups they own, so nobody can join between counting members and deleting.
        // acceptInvite takes a share lock on the group before adding a member
        const owned = await tx
          .select()
          .from(groups)
          .where(inArray(groups.id, ownedIds))
          .orderBy(asc(groups.name), asc(groups.id))
          .for("update");
        const memberCounts = await tx
          .select({ groupId: groupMembers.groupId, members: count() })
          .from(groupMembers)
          .where(inArray(groupMembers.groupId, ownedIds))
          .groupBy(groupMembers.groupId);
        const withMembers = new Set(
          memberCounts.filter((row) => row.members > 1).map((row) => row.groupId),
        );

        if (withMembers.size > 0) {
          return {
            status: "owns-groups-with-members",
            groups: owned.filter((group) => withMembers.has(group.id)),
          };
        }

        // They're the only member of each. Cascades to the groups' memberships, invites and
        // shared games lists, as when the last member leaves a group
        await tx.delete(groups).where(inArray(groups.id, ownedIds));
      }

      // Cascades to their sessions and sign-in details (so they're signed out everywhere and
      // can't sign in again), their profile (freeing their username), their games and those
      // games' shares, their group memberships, and invites they created. Invites they used
      // keep the row with usedBy cleared
      const deleted = await tx
        .delete(users)
        .where(eq(users.id, userId))
        .returning({ id: users.id });

      if (deleted.length === 0) {
        throw new Error("Signed-in user not found");
      }

      return { status: "deleted" };
    });
  }
}
