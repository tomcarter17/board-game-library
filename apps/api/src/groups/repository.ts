import { and, asc, desc, eq, getTableColumns, inArray, isNull, sql } from "drizzle-orm";

import type { DrizzleDb, DrizzleTransaction } from "../db/db";
import { games } from "../games/models";
import { profiles } from "../profiles/models";
import { groupGames, groupInvites, groupMembers, groups } from "./models";
import type {
  AcceptInviteResult,
  CreateGroupInput,
  DeleteGroupResult,
  GroupGameRow,
  GroupInviteRow,
  GroupMemberRow,
  InvitePreviewRow,
  LeaveGroupResult,
  MemberGroupRow,
  RenameGroupInput,
  TransferOwnershipResult,
} from "./types";

// Group methods are scoped to one user: groups they aren't a member of behave as if they don't exist
export interface GroupRepository {
  getGroup(userId: string, groupId: string): Promise<MemberGroupRow | undefined>;
  getGroupList(userId: string): Promise<MemberGroupRow[]>;
  // The owner first, then everyone else by username. Undefined if the user isn't a member
  getGroupMembers(userId: string, groupId: string): Promise<GroupMemberRow[] | undefined>;
  // The group's library: games its members have shared with it, by name. Undefined if the user
  // isn't a member
  getGroupGames(userId: string, groupId: string): Promise<GroupGameRow[] | undefined>;
  // The creator becomes the group's owner
  createGroup(userId: string, input: CreateGroupInput): Promise<MemberGroupRow>;
  // Undefined, changing nothing, unless the user is the group's owner
  renameGroup(
    groupId: string,
    ownerId: string,
    input: RenameGroupInput,
  ): Promise<MemberGroupRow | undefined>;
  // Makes another member the owner and the old owner an ordinary member. Also revokes the old
  // owner's pending invites, so they don't work again if ownership is ever handed back
  transferOwnership(
    groupId: string,
    ownerId: string,
    newOwnerId: string,
  ): Promise<TransferOwnershipResult>;
  // Removes the user from the group and unshares their games from it. The games stay in their
  // library. An owner can only leave as the group's last member, which deletes the group
  leaveGroup(groupId: string, userId: string): Promise<LeaveGroupResult>;
  // Deletes the group for every member: its memberships, invites and shared games list. Never
  // touches games, so everyone's games stay in their own library. Only the owner can do this
  deleteGroup(groupId: string, ownerId: string): Promise<DeleteGroupResult>;

  // Managing invites isn't scoped to a user: callers must first check the user owns the group
  createInvite(groupId: string, createdBy: string, tokenHash: string): Promise<GroupInviteRow>;
  // Invites that are neither used nor revoked, newest first
  getPendingInvites(groupId: string): Promise<GroupInviteRow[]>;
  // False if there's no such pending invite in the group
  revokeInvite(groupId: string, inviteId: string): Promise<boolean>;

  // Using an invite: anyone with the link may do this. An invite is only valid while it's unused,
  // unrevoked, and its creator is still the group's owner; otherwise these return undefined, without
  // saying why, so tokens can't be probed
  getInvitePreview(userId: string, tokenHash: string): Promise<InvitePreviewRow | undefined>;
  acceptInvite(userId: string, tokenHash: string): Promise<AcceptInviteResult | undefined>;
}

// Accepts the database or a transaction
type Executor = Pick<DrizzleDb, "select">;

// Deletes groups, cascading to their memberships, invites and shared games lists. Never touches
// games, so everyone's games stay in their own library. Callers must hold a lock on each group's row
// or its owner's membership, so nothing changes underneath them
export async function deleteGroupRows(tx: DrizzleTransaction, groupIds: string[]) {
  await tx.delete(groups).where(inArray(groups.id, groupIds));
}

function validInvites(executor: Executor, tokenHash: string) {
  return executor
    .select({ invite: getTableColumns(groupInvites), group: getTableColumns(groups) })
    .from(groupInvites)
    .innerJoin(groups, eq(groups.id, groupInvites.groupId))
    .innerJoin(
      groupMembers,
      and(
        eq(groupMembers.groupId, groupInvites.groupId),
        eq(groupMembers.userId, groupInvites.createdBy),
        // Only owners can invite, so an owner who leaves or hands over ownership takes their
        // invites with them
        eq(groupMembers.role, "owner"),
      ),
    )
    .where(
      and(
        eq(groupInvites.tokenHash, tokenHash),
        isNull(groupInvites.revokedAt),
        isNull(groupInvites.usedAt),
      ),
    );
}

const isPending = and(isNull(groupInvites.revokedAt), isNull(groupInvites.usedAt));

export class DrizzleGroupRepository implements GroupRepository {
  private readonly db: DrizzleDb;

  constructor(db: DrizzleDb) {
    this.db = db;
  }

  private memberGroups(userId: string) {
    return this.db
      .select({ ...getTableColumns(groups), role: groupMembers.role })
      .from(groups)
      .innerJoin(
        groupMembers,
        and(eq(groupMembers.groupId, groups.id), eq(groupMembers.userId, userId)),
      );
  }

  async getGroup(userId: string, groupId: string) {
    const [group] = await this.memberGroups(userId).where(eq(groups.id, groupId)).limit(1);

    return group;
  }

  async getGroupList(userId: string) {
    return await this.memberGroups(userId).orderBy(asc(groups.name), asc(groups.id));
  }

  async getGroupMembers(userId: string, groupId: string) {
    if (!(await this.getGroup(userId, groupId))) {
      return undefined;
    }

    return await this.db
      .select({
        profile: getTableColumns(profiles),
        role: groupMembers.role,
        joinedAt: groupMembers.joinedAt,
      })
      .from(groupMembers)
      .innerJoin(profiles, eq(profiles.userId, groupMembers.userId))
      .where(eq(groupMembers.groupId, groupId))
      .orderBy(
        sql`${groupMembers.role} = 'owner' desc`,
        asc(sql`lower(${profiles.username})`),
        asc(profiles.userId),
      );
  }

  async getGroupGames(userId: string, groupId: string) {
    if (!(await this.getGroup(userId, groupId))) {
      return undefined;
    }

    return await this.db
      .select({
        game: getTableColumns(games),
        owner: getTableColumns(profiles),
        sharedAt: groupGames.sharedAt,
      })
      .from(groupGames)
      .innerJoin(games, eq(games.id, groupGames.gameId))
      // Only games whose owner is still in the group, so a member who leaves takes their games
      // with them
      .innerJoin(
        groupMembers,
        and(eq(groupMembers.groupId, groupGames.groupId), eq(groupMembers.userId, games.userId)),
      )
      .innerJoin(profiles, eq(profiles.userId, games.userId))
      .where(eq(groupGames.groupId, groupId))
      .orderBy(
        asc(sql`lower(${games.name})`),
        asc(sql`lower(${profiles.username})`),
        asc(games.id),
      );
  }

  // One transaction, so a group never exists without its owner
  async createGroup(userId: string, input: CreateGroupInput) {
    return await this.db.transaction(async (tx) => {
      const [group] = await tx.insert(groups).values(input).returning();

      if (!group) {
        throw new Error("Insert returned no rows");
      }

      const [membership] = await tx
        .insert(groupMembers)
        .values({ groupId: group.id, userId, role: "owner" })
        .returning({ role: groupMembers.role });

      if (!membership) {
        throw new Error("Insert returned no rows");
      }

      return { ...group, role: membership.role };
    });
  }

  // One statement, so ownership can't be handed over between checking it and renaming
  async renameGroup(groupId: string, ownerId: string, input: RenameGroupInput) {
    const [group] = await this.db
      .update(groups)
      .set(input)
      .where(
        and(
          eq(groups.id, groupId),
          inArray(
            groups.id,
            this.db
              .select({ groupId: groupMembers.groupId })
              .from(groupMembers)
              .where(and(eq(groupMembers.userId, ownerId), eq(groupMembers.role, "owner"))),
          ),
        ),
      )
      .returning();

    return group && { ...group, role: "owner" as const };
  }

  // One transaction, so a group is never left with no owner or two, and the old owner's invites
  // are revoked together with their role
  async transferOwnership(groupId: string, ownerId: string, newOwnerId: string) {
    return await this.db.transaction(async (tx): Promise<TransferOwnershipResult> => {
      const membership = (userId: string) =>
        and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId));

      // Locks the owner's row, so two transfers from the same owner can't both go through: the
      // second re-checks once the first commits, and finds they're no longer the owner
      const [owner] = await tx
        .select({ userId: groupMembers.userId })
        .from(groupMembers)
        .where(and(membership(ownerId), eq(groupMembers.role, "owner")))
        .for("update");

      if (!owner) {
        return "not-owner";
      }

      // Locks the new owner's row, so they can't leave or be removed while this runs
      const [newOwner] = await tx
        .select({ role: groupMembers.role })
        .from(groupMembers)
        .where(membership(newOwnerId))
        .for("update");

      if (!newOwner || newOwner.role === "owner") {
        return "not-member";
      }

      // Demote first: group_members_one_owner_idx rejects a moment with two owners
      await tx.update(groupMembers).set({ role: "member" }).where(membership(ownerId));
      await tx.update(groupMembers).set({ role: "owner" }).where(membership(newOwnerId));
      await tx
        .update(groupInvites)
        .set({ revokedAt: new Date() })
        .where(
          and(eq(groupInvites.groupId, groupId), eq(groupInvites.createdBy, ownerId), isPending),
        );

      return "transferred";
    });
  }

  // One transaction, so a member's games are unshared together with their leaving, and a group is
  // only deleted if its owner really is its last member
  async leaveGroup(groupId: string, userId: string) {
    return await this.db.transaction(async (tx): Promise<LeaveGroupResult> => {
      // Locks the member's row, so ownership can't be handed to them while they leave
      const [membership] = await tx
        .select({ role: groupMembers.role })
        .from(groupMembers)
        .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)))
        .for("update");

      if (!membership) {
        return "not-member";
      }

      if (membership.role === "owner") {
        // Locks the group, so nobody can join between counting its members and deleting it.
        // acceptInvite takes a share lock on the group before adding a member
        await tx.select({ id: groups.id }).from(groups).where(eq(groups.id, groupId)).for("update");

        const memberCount = await tx.$count(groupMembers, eq(groupMembers.groupId, groupId));

        if (memberCount > 1) {
          return "owner-with-members";
        }

        await deleteGroupRows(tx, [groupId]);

        return "deleted-group";
      }

      await tx
        .delete(groupGames)
        .where(
          and(
            eq(groupGames.groupId, groupId),
            inArray(
              groupGames.gameId,
              tx.select({ id: games.id }).from(games).where(eq(games.userId, userId)),
            ),
          ),
        );
      await tx
        .delete(groupMembers)
        .where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));

      return "left";
    });
  }

  // One transaction, so ownership can't be handed over between checking it and deleting the group
  async deleteGroup(groupId: string, ownerId: string) {
    return await this.db.transaction(async (tx): Promise<DeleteGroupResult> => {
      // Locks the owner's row, as transferOwnership does, so a transfer either finishes first, and
      // this finds they're no longer the owner, or waits until the group is gone
      const [owner] = await tx
        .select({ userId: groupMembers.userId })
        .from(groupMembers)
        .where(
          and(
            eq(groupMembers.groupId, groupId),
            eq(groupMembers.userId, ownerId),
            eq(groupMembers.role, "owner"),
          ),
        )
        .for("update");

      if (!owner) {
        return "not-owner";
      }

      // Deleting the group's row waits for anyone joining, who holds a share lock on it
      // (acceptInvite), and their invite is gone once it's deleted
      await deleteGroupRows(tx, [groupId]);

      return "deleted";
    });
  }

  async createInvite(groupId: string, createdBy: string, tokenHash: string) {
    const [invite] = await this.db
      .insert(groupInvites)
      .values({ groupId, createdBy, tokenHash })
      .returning();

    if (!invite) {
      throw new Error("Insert returned no rows");
    }

    return invite;
  }

  async getPendingInvites(groupId: string) {
    return await this.db
      .select()
      .from(groupInvites)
      .where(and(eq(groupInvites.groupId, groupId), isPending))
      .orderBy(desc(groupInvites.createdAt), asc(groupInvites.id));
  }

  async revokeInvite(groupId: string, inviteId: string) {
    const revoked = await this.db
      .update(groupInvites)
      .set({ revokedAt: new Date() })
      .where(and(eq(groupInvites.id, inviteId), eq(groupInvites.groupId, groupId), isPending))
      .returning({ id: groupInvites.id });

    return revoked.length > 0;
  }

  async getInvitePreview(userId: string, tokenHash: string) {
    const [found] = await validInvites(this.db, tokenHash).limit(1);

    if (!found) {
      return undefined;
    }

    // The creator is the owner, so they have a profile
    const [invitedBy] = await this.db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, found.invite.createdBy));

    if (!invitedBy) {
      return undefined;
    }

    const memberCount = await this.db.$count(
      groupMembers,
      eq(groupMembers.groupId, found.group.id),
    );
    const membership = await this.getGroup(userId, found.group.id);

    return { group: found.group, memberCount, invitedBy, isMember: !!membership };
  }

  async acceptInvite(userId: string, tokenHash: string) {
    return await this.db.transaction(async (tx) => {
      const [target] = await tx
        .select({ groupId: groupInvites.groupId })
        .from(groupInvites)
        .where(eq(groupInvites.tokenHash, tokenHash));

      if (!target) {
        return undefined;
      }

      // Share-locks the group before the invite, in the same order as leaveGroup locks them, so a
      // sole owner can't delete the group while someone joins it. If they deleted it first, the
      // invite is gone too and the check below fails
      await tx
        .select({ id: groups.id })
        .from(groups)
        .where(eq(groups.id, target.groupId))
        .for("share");

      // Locks the invite, so two people can't both use it. Someone waiting on the lock re-checks
      // the conditions once it's released, and finds the invite used
      const [found] = await validInvites(tx, tokenHash)
        .limit(1)
        .for("update", { of: groupInvites });

      if (!found) {
        return undefined;
      }

      const [joined] = await tx
        .insert(groupMembers)
        .values({ groupId: found.group.id, userId, role: "member" })
        .onConflictDoNothing()
        .returning({ role: groupMembers.role });

      // Already a member: leave the invite for someone else
      if (!joined) {
        const [existing] = await tx
          .select({ role: groupMembers.role })
          .from(groupMembers)
          .where(and(eq(groupMembers.groupId, found.group.id), eq(groupMembers.userId, userId)));

        if (!existing) {
          throw new Error("Membership conflicted but wasn't found");
        }

        return { group: { ...found.group, role: existing.role }, joined: false };
      }

      await tx
        .update(groupInvites)
        .set({ usedBy: userId, usedAt: new Date() })
        .where(eq(groupInvites.id, found.invite.id));

      return { group: { ...found.group, role: joined.role }, joined: true };
    });
  }
}
