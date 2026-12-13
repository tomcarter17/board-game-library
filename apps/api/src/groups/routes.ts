import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import * as z from "zod";

import type { AuthVariables } from "../auth/middleware";
import type { ProfileRepository } from "../profiles/repository";
import { requireProfile } from "../profiles/require-profile";
import { generateInviteToken, hashInviteToken } from "./invite-token";
import type { GroupRepository } from "./repository";
import { createGroupSchema, renameGroupSchema, transferOwnershipSchema } from "./schemas";
import {
  toGroupGameResponse,
  toGroupInviteResponse,
  toGroupMemberResponse,
  toGroupResponse,
} from "./serializers";

// Rejects malformed IDs with a 400 instead of letting Postgres fail on the uuid cast
const groupIdParam = zValidator("param", z.object({ groupId: z.uuid() }));
const inviteIdParam = zValidator("param", z.object({ groupId: z.uuid(), inviteId: z.uuid() }));

const notFound = { error: "Not Found" } as const;
export const ownerRequired = { error: "Only the group's owner can do this" } as const;
export const newOwnerNotMember = {
  error: "The new owner must be another member of the group",
  code: "NEW_OWNER_NOT_MEMBER",
} as const;
export const ownerMustTransfer = {
  error: "Make another member the owner before leaving the group",
  code: "OWNER_MUST_TRANSFER",
} as const;

// Expects requireAuth to have run. Groups show members to each other by username, so every route
// also requires the user to have chosen one
export function createGroupRoutes(
  groupRepository: GroupRepository,
  profileRepository: ProfileRepository,
) {
  // Only the owner manages invites. Other members get a 403; non-members the usual 404
  const getOwnerAccess = async (userId: string, groupId: string) => {
    const group = await groupRepository.getGroup(userId, groupId);

    if (!group) {
      return "not-found";
    }

    return group.role === "owner" ? "owner" : "forbidden";
  };

  return (
    new Hono<{ Variables: AuthVariables }>()
      .use(requireProfile(profileRepository))
      .get("/", async (c) => {
        const groups = await groupRepository.getGroupList(c.var.userId);

        return c.json(groups.map(toGroupResponse));
      })
      .post("/", zValidator("json", createGroupSchema), async (c) => {
        const group = await groupRepository.createGroup(c.var.userId, c.req.valid("json"));

        return c.json(toGroupResponse(group), 201);
      })
      .get("/:groupId", groupIdParam, async (c) => {
        const group = await groupRepository.getGroup(c.var.userId, c.req.valid("param").groupId);

        // Same response as a group that doesn't exist, so non-members can't tell it's there
        if (!group) {
          return c.json(notFound, 404);
        }

        return c.json(toGroupResponse(group));
      })
      // Only the owner renames the group. Members see the new name the next time they load it
      .patch("/:groupId", groupIdParam, zValidator("json", renameGroupSchema), async (c) => {
        const { groupId } = c.req.valid("param");
        const access = await getOwnerAccess(c.var.userId, groupId);

        if (access === "not-found") {
          return c.json(notFound, 404);
        }
        if (access === "forbidden") {
          return c.json(ownerRequired, 403);
        }

        const group = await groupRepository.renameGroup(groupId, c.var.userId, {
          name: c.req.valid("json").name,
        });

        // Another request transferred ownership between the check above and this one
        if (!group) {
          return c.json(ownerRequired, 403);
        }

        return c.json(toGroupResponse(group));
      })
      // Deletes the group for everyone, even if it has other members. Only the owner can do this.
      // Members' games stay in their own libraries
      .delete("/:groupId", groupIdParam, async (c) => {
        const { groupId } = c.req.valid("param");
        const access = await getOwnerAccess(c.var.userId, groupId);

        if (access === "not-found") {
          return c.json(notFound, 404);
        }
        if (access === "forbidden") {
          return c.json(ownerRequired, 403);
        }

        // Another request transferred ownership between the check above and this one
        if ((await groupRepository.deleteGroup(groupId, c.var.userId)) === "not-owner") {
          return c.json(ownerRequired, 403);
        }

        return c.body(null, 204);
      })
      .get("/:groupId/members", groupIdParam, async (c) => {
        const members = await groupRepository.getGroupMembers(
          c.var.userId,
          c.req.valid("param").groupId,
        );

        // Same 404 as GET /:groupId, so non-members can't tell the group exists
        if (!members) {
          return c.json(notFound, 404);
        }

        return c.json(members.map(toGroupMemberResponse));
      })
      .get("/:groupId/games", groupIdParam, async (c) => {
        const groupGames = await groupRepository.getGroupGames(
          c.var.userId,
          c.req.valid("param").groupId,
        );

        // Same 404 as GET /:groupId, so non-members can't tell the group exists
        if (!groupGames) {
          return c.json(notFound, 404);
        }

        return c.json(groupGames.map(toGroupGameResponse));
      })
      // Hands the group to another member straight away; they don't need to accept. Responds with the
      // group as the old owner now sees it
      .put(
        "/:groupId/owner",
        groupIdParam,
        zValidator("json", transferOwnershipSchema),
        async (c) => {
          const { groupId } = c.req.valid("param");
          const { userId: newOwnerId } = c.req.valid("json");
          const access = await getOwnerAccess(c.var.userId, groupId);

          if (access === "not-found") {
            return c.json(notFound, 404);
          }
          if (access === "forbidden") {
            return c.json(ownerRequired, 403);
          }

          const result = await groupRepository.transferOwnership(groupId, c.var.userId, newOwnerId);

          // Another request transferred ownership between the check above and this one
          if (result === "not-owner") {
            return c.json(ownerRequired, 403);
          }
          // Includes the owner choosing themselves
          if (result === "not-member") {
            return c.json(newOwnerNotMember, 400);
          }

          const group = await groupRepository.getGroup(c.var.userId, groupId);

          if (!group) {
            throw new Error("Transferred ownership, but can't see the group");
          }

          return c.json(toGroupResponse(group));
        },
      )
      // The signed-in user leaves the group. If they're its owner and last member, the group is
      // deleted too. An owner with other members must transfer ownership first
      .delete("/:groupId/membership", groupIdParam, async (c) => {
        const result = await groupRepository.leaveGroup(c.req.valid("param").groupId, c.var.userId);

        // Same 404 as GET /:groupId, so non-members can't tell the group exists
        if (result === "not-member") {
          return c.json(notFound, 404);
        }
        if (result === "owner-with-members") {
          return c.json(ownerMustTransfer, 409);
        }

        return c.body(null, 204);
      })
      .get("/:groupId/invites", groupIdParam, async (c) => {
        const { groupId } = c.req.valid("param");
        const access = await getOwnerAccess(c.var.userId, groupId);

        if (access === "not-found") {
          return c.json(notFound, 404);
        }
        if (access === "forbidden") {
          return c.json(ownerRequired, 403);
        }

        const invites = await groupRepository.getPendingInvites(groupId);

        return c.json(invites.map(toGroupInviteResponse));
      })
      .post("/:groupId/invites", groupIdParam, async (c) => {
        const { groupId } = c.req.valid("param");
        const access = await getOwnerAccess(c.var.userId, groupId);

        if (access === "not-found") {
          return c.json(notFound, 404);
        }
        if (access === "forbidden") {
          return c.json(ownerRequired, 403);
        }

        const token = generateInviteToken();
        const invite = await groupRepository.createInvite(
          groupId,
          c.var.userId,
          hashInviteToken(token),
        );

        return c.json({ ...toGroupInviteResponse(invite), token }, 201);
      })
      .delete("/:groupId/invites/:inviteId", inviteIdParam, async (c) => {
        const { groupId, inviteId } = c.req.valid("param");
        const access = await getOwnerAccess(c.var.userId, groupId);

        if (access === "not-found") {
          return c.json(notFound, 404);
        }
        if (access === "forbidden") {
          return c.json(ownerRequired, 403);
        }

        if (!(await groupRepository.revokeInvite(groupId, inviteId))) {
          return c.json(notFound, 404);
        }

        return c.body(null, 204);
      })
  );
}
