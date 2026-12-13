import { expect, test } from "@playwright/test";

import { signUpNewUser } from "./helpers";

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
