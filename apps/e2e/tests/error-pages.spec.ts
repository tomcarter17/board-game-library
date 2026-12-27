import type { Page } from "@playwright/test";

import { expect, test } from "./user-pool";

const heading = (page: Page, name: string) => page.getByRole("heading", { name, level: 1 });

test("a signed-out visitor gets a 404 page for an unknown URL", async ({ page }) => {
  const response = await page.goto("/no-such-page/at-all");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL("/no-such-page/at-all");
  await expect(heading(page, "Page not found")).toBeVisible();
  await expect(page.getByRole("link", { name: "Groups" })).toBeHidden();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Privacy" })).toBeVisible();

  await page.getByRole("link", { name: "Go home" }).click();
  await expect(heading(page, "Welcome back")).toBeVisible();
});

test("a signed-in user keeps the sidebar on a 404 page", async ({ signedInAs }) => {
  const { page } = await signedInAs("notFoundUser");
  // React reports a mismatch between the server's HTML and the browser's as an error
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of [
    "/no-such-page",
    "/groups/00000000-0000-4000-8000-000000000000",
    "/groups/not-an-id",
    "/games/00000000-0000-4000-8000-000000000000",
    "/games/not-an-id",
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(heading(page, "Page not found")).toBeVisible();
    await expect(page.getByRole("link", { name: "Groups" })).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
  }

  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Go home" }).click();
  await expect(heading(page, "Games")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a page that fails to load can be tried again", async ({ signedInAs }) => {
  const { page } = await signedInAs("errorUser");
  await page.waitForLoadState("networkidle");
  await page.route("**/api/groups", (route) =>
    route.fulfill({ status: 500, json: { error: "Internal Server Error" } }),
  );

  await page.getByRole("link", { name: "Groups" }).click();
  await expect(heading(page, "Something went wrong")).toBeVisible();
  await expect(page.getByText("Internal Server Error")).toBeHidden();
  await expect(page.getByRole("link", { name: "Groups" })).toBeVisible();

  await page.unroute("**/api/groups");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(heading(page, "Groups")).toBeVisible();
});
