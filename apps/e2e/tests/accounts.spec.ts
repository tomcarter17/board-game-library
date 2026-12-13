import { expect, test } from "@playwright/test";

import { createGroup, createInviteLink, signUpNewUser } from "./helpers";

// Coming back to that page after signing in is covered by following an invite link (groups.spec.ts)
test("sends signed-out visitors to sign in, remembering where they were going", async ({
  page,
}) => {
  await page.goto("/groups");

  await expect(page).toHaveURL("/auth/sign-in?redirect=%2Fgroups");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("a new user can sign up, choose a username, sign out and sign back in", async ({ page }) => {
  const user = await signUpNewUser(page);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

  await page.goto("/");
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  // Straight to the app: the username was saved, so they aren't asked for it again
  await expect(page.getByRole("heading", { name: "Games", level: 1 })).toBeVisible();
  await expect(page).toHaveURL("/");
});

test("signing out stops the session working straight away", async ({ page, playwright }) => {
  await signUpNewUser(page);

  // A copy of the session cookie, as someone who'd taken it might keep
  const storageState = await page.context().storageState();
  const stolen = await playwright.request.newContext({
    baseURL: test.info().project.use.baseURL,
    storageState,
  });
  expect((await stolen.get("/api/games")).status()).toBe(200);

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

  expect((await stolen.get("/api/games")).status()).toBe(401);
  await stolen.dispose();
});

test("a user deletes their account, once they've handed over groups with other members", async ({
  browser,
  page,
  playwright,
}) => {
  const groupName = `Game night ${crypto.randomUUID().slice(0, 8)}`;
  const soloGroupName = `Just me ${crypto.randomUUID().slice(0, 8)}`;
  const user = await signUpNewUser(page);
  await createGroup(page, soloGroupName);
  await page.goto("/");
  await createGroup(page, groupName);
  const member = await (await browser.newContext()).newPage();
  const memberUser = await signUpNewUser(member);
  await member.goto(await createInviteLink(page));
  await member.getByRole("button", { name: "Join group" }).click();
  await expect(member.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();

  // A copy of the session cookie, to check it stops working
  const stolen = await playwright.request.newContext({
    baseURL: test.info().project.use.baseURL,
    storageState: await page.context().storageState(),
  });

  // Deleting is blocked while they own a group with another member, which they're told about
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Delete account" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete account" });
  await dialog.getByRole("button", { name: "Delete account" }).click();
  await expect(dialog.getByText("make another member the owner of each")).toBeVisible();
  await expect(dialog.getByRole("listitem")).toHaveText([groupName]);
  await dialog.getByRole("button", { name: "OK" }).click();
  await expect(dialog).toBeHidden();

  // They hand the group over
  await page.goto("/groups");
  await page.getByRole("link", { name: groupName }).click();
  await page.getByRole("button", { name: `Make ${memberUser.username} the owner` }).click();
  const transferDialog = page.getByRole("alertdialog", { name: "Transfer ownership" });
  await transferDialog.getByRole("button", { name: "Transfer ownership" }).click();
  await expect(transferDialog).toBeHidden();

  // Now deleting goes through, and they're signed out
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Delete account" }).click();
  await dialog.getByRole("button", { name: "Delete account" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByText("Your account has been deleted.")).toBeVisible();
  expect((await stolen.get("/api/games")).status()).toBe(401);
  await stolen.dispose();

  // They can't sign in again
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/invalid email or password/i)).toBeVisible();

  // The other member no longer sees them in the group, and their username is free again
  await member.reload();
  const members = member.getByRole("region", { name: "Members" });
  await expect(members.getByText(memberUser.username)).toBeVisible();
  await expect(members.getByText(user.username)).toBeHidden();
  const availability = await member.request.get(
    `/api/profile/username-availability?username=${user.username}`,
  );
  expect(await availability.json()).toMatchObject({ available: true });
});
