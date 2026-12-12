import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import * as z from "zod";

import type { AuthVariables } from "../auth";
import type { ProfileRepository } from "../profiles/repository";
import { requireProfile } from "../profiles/require-profile";
import { generateInviteToken, hashInviteToken } from "./invite-token";
import type { GroupRepository } from "./repository";
import { createGroupSchema } from "./schemas";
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

  return new Hono<{ Variables: AuthVariables }>()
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
    });
}
