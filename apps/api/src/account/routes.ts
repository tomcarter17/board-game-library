import { Hono } from "hono";

import type { AuthVariables } from "../auth/middleware";
import type { AccountRepository } from "./repository";

export const mustTransferGroups = {
  error: "Make another member the owner of each of these groups before deleting your account",
  code: "OWNS_GROUPS_WITH_MEMBERS",
} as const;

// Expects requireSession to have run. Doesn't need a username: anyone signed in can delete their
// account, even if they never chose one
export function createAccountRoutes(accountRepository: AccountRepository) {
  return (
    new Hono<{ Variables: AuthVariables }>()
      // Deletes the signed-in user's account straight away and permanently. Their session stops
      // working, so the client should sign out to clear the cookie
      .delete("/", async (c) => {
        const result = await accountRepository.deleteAccount(c.var.userId);

        if (result.status === "owns-groups-with-members") {
          return c.json(
            {
              ...mustTransferGroups,
              groups: result.groups.map((group) => ({ id: group.id, name: group.name })),
            },
            409,
          );
        }

        return c.body(null, 204);
      })
  );
}
