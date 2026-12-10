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
