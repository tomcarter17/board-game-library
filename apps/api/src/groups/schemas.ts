import * as z from "zod";

export const GROUP_NAME_MAX_LENGTH = 50;

export const groupNameSchema = z
  .string()
  .trim()
  .min(1, "You must enter a name")
  .max(GROUP_NAME_MAX_LENGTH, `Must be at most ${GROUP_NAME_MAX_LENGTH} characters`);

/** Request body for creating a group. Used by the API to validate and by clients' forms. */
export const createGroupSchema = z.object({ name: groupNameSchema });

export type CreateGroupRequest = z.infer<typeof createGroupSchema>;

/** Request body for renaming a group. The same name rules apply as when creating one. */
export const renameGroupSchema = z.object({ name: groupNameSchema });

export type RenameGroupRequest = z.infer<typeof renameGroupSchema>;

/** Request body for looking up or accepting an invite: the token from the invite link. */
export const inviteTokenSchema = z.object({ token: z.string().min(1).max(100) });

export type InviteTokenRequest = z.infer<typeof inviteTokenSchema>;

/** Request body for transferring a group's ownership: the member who becomes its owner. */
export const transferOwnershipSchema = z.object({ userId: z.string().min(1) });

export type TransferOwnershipRequest = z.infer<typeof transferOwnershipSchema>;
