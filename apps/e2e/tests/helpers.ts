import { expect, type Page } from "@playwright/test";

export interface TestUser {
  name: string;
  email: string;
  password: string;
  username: string;
}

// Every test makes its own users, so tests can run in parallel and in any order
export function newUser(): TestUser {
  const id = crypto.randomUUID().replaceAll("-", "").slice(0, 12);

  return {
    name: `E2E ${id}`,
    email: `e2e-${id}@example.com`,
    password: `e2e-password-${id}`,
    username: `e2e_${id}`,
  };
}

// Fills in and submits the sign-up form, which must already be open
export async function signUp(page: Page, user: TestUser) {
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill(user.name);
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Create account" }).click();
}

// Every new account is sent to choose a username before it can use the app
export async function chooseUsername(page: Page, user: TestUser) {
  await expect(page.getByRole("heading", { name: "Choose a username" })).toBeVisible();
  await page.getByLabel("Username").fill(user.username);
  // Continue stays disabled until the API confirms the username is free
  await expect(page.getByText("Username available")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
}

// Signs up a new user from scratch and leaves them on their (empty) games page
export async function signUpNewUser(page: Page, user = newUser()): Promise<TestUser> {
  await page.goto("/auth/sign-up");
  await signUp(page, user);
  await chooseUsername(page, user);
  await expect(page.getByRole("heading", { name: "Games", level: 1 })).toBeVisible();
  return user;
}

export async function createGame(page: Page, name: string) {
  await page.getByRole("button", { name: "Create game" }).click();
  const dialog = page.getByRole("dialog", { name: "Create game" });
  await dialog.getByLabel("Name").fill(name);
  await dialog.getByRole("button", { name: "Submit" }).click();
  await expect(dialog).toBeHidden();
}
