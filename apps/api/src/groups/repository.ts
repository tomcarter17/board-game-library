import { and, asc, eq, getTableColumns, sql } from "drizzle-orm";

import type { DrizzleDb } from "../db/db";
import { profiles } from "../profiles/models";
import { groupMembers, groups } from "./models";
import type { CreateGroupInput, GroupMemberRow, MemberGroupRow } from "./types";

// Every method is scoped to one user: groups they aren't a member of behave as if they don't exist
export interface GroupRepository {
  getGroup(userId: string, groupId: string): Promise<MemberGroupRow | undefined>;
  getGroupList(userId: string): Promise<MemberGroupRow[]>;
  // The owner first, then everyone else by username. Undefined if the user isn't a member
  getGroupMembers(userId: string, groupId: string): Promise<GroupMemberRow[] | undefined>;
  // The creator becomes the group's owner
  createGroup(userId: string, input: CreateGroupInput): Promise<MemberGroupRow>;
}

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
}
