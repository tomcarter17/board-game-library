import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";

import type { AuthVariables } from "../auth/middleware";
import type { ProfileRepository } from "../profiles/repository";
import { requireProfile } from "../profiles/require-profile";
import { hashInviteToken } from "./invite-token";
import type { GroupRepository } from "./repository";
import { inviteTokenSchema } from "./schemas";
import { toAcceptInviteResponse, toInvitePreviewResponse } from "./serializers";

// Unknown, used and revoked invites all get this, so tokens can't be probed
export const inviteInvalid = {
  error: "This invite link is invalid or has already been used",
  code: "INVITE_INVALID",
} as const;

// Expects requireAuth to have run. Joining shows the user to the group's members, so it requires a
// username like the group routes do. The token goes in the body rather than the path, so it isn't
// written to request logs
export function createInviteRoutes(
  groupRepository: GroupRepository,
  profileRepository: ProfileRepository,
) {
  return new Hono<{ Variables: AuthVariables }>()
    .use(requireProfile(profileRepository))
    .post("/preview", zValidator("json", inviteTokenSchema), async (c) => {
      const preview = await groupRepository.getInvitePreview(
        c.var.userId,
        hashInviteToken(c.req.valid("json").token),
      );

      if (!preview) {
        return c.json(inviteInvalid, 404);
      }

      return c.json(toInvitePreviewResponse(preview));
    })
    .post("/accept", zValidator("json", inviteTokenSchema), async (c) => {
      const result = await groupRepository.acceptInvite(
        c.var.userId,
        hashInviteToken(c.req.valid("json").token),
      );

      if (!result) {
        return c.json(inviteInvalid, 404);
      }

      return c.json(toAcceptInviteResponse(result));
    });
}
