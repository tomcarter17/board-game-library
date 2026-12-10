import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import * as z from "zod";

import type { AuthVariables } from "../auth";
import type { ProfileRepository } from "../profiles/repository";
import { requireProfile } from "../profiles/require-profile";
import type { GroupRepository } from "./repository";
import { createGroupSchema } from "./schemas";
import { toGroupMemberResponse, toGroupResponse } from "./serializers";

// Rejects malformed IDs with a 400 instead of letting Postgres fail on the uuid cast
const groupIdParam = zValidator("param", z.object({ groupId: z.uuid() }));

// Expects requireAuth to have run. Groups show members to each other by username, so every route
// also requires the user to have chosen one
export function createGroupRoutes(
  groupRepository: GroupRepository,
  profileRepository: ProfileRepository,
) {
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
        return c.json({ error: "Not Found" }, 404);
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
        return c.json({ error: "Not Found" }, 404);
      }

      return c.json(members.map(toGroupMemberResponse));
    });
}
