import { readFileSync } from "node:fs";
import path from "node:path";

import { test as base, expect, type Page } from "@playwright/test";

import { signUpNewUser, type TestUser } from "./helpers";

// Users signed up once per run by user-pool.setup.ts before any test starts, so tests skip the
// sign-up and username screens and start signed in, which is quicker.
// Each test gets its own users from here, so tests stay independent: never use a user in two tests.
// Add one when a test needs another signed-in user. Tests about signing up still sign up for real
export const POOL_USERS = [
  "inviteOwner",
  "transferOwner",
  "transferMember",
  "transferStranger",
  "leaveOwner",
  "leaveMember",
  "renameOwner",
  "renameMember",
  "deleteOwner",
  "deleteMember",
  "libraryAdder",
  "libraryAlice",
  "libraryBob",
  "sharedUiLight",
  "sharedUiDark",
  "securityUser",
  "legalUser",
  "notFoundUser",
  "errorUser",
] as const;

export type PoolUser = (typeof POOL_USERS)[number];

const AUTH_DIR = path.resolve(import.meta.dirname, "../playwright/.auth");

// Where setup saves a pool user's details and their signed-in browser state
export function poolUserFiles(key: PoolUser) {
  return {
    user: path.join(AUTH_DIR, `${key}.user.json`),
    storageState: path.join(AUTH_DIR, `${key}.state.json`),
  };
}

export const test = base.extend<{
  // Opens a page, in its own browser context, signed in as the pool user and on their games page
  signedInAs: (key: PoolUser) => Promise<{ page: Page; user: TestUser }>;
}>({
  signedInAs: async ({ browser }, use, testInfo) => {
    await use(async (key) => {
      // A retry gets fresh users: the pool's ones still hold whatever the failed attempt left behind
      if (testInfo.retry > 0) {
        const page = await (await browser.newContext()).newPage();
        return { page, user: await signUpNewUser(page) };
      }

      const files = poolUserFiles(key);
      const user = JSON.parse(readFileSync(files.user, "utf8")) as TestUser;
      const page = await (await browser.newContext({ storageState: files.storageState })).newPage();
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "Games", level: 1 })).toBeVisible();
      return { page, user };
    });
  },
});

export { expect };
