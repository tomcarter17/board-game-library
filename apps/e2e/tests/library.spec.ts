import { expect, test } from "@playwright/test";

import { createGame, signUpNewUser } from "./helpers";

test("adds a game to the library, and it's still there after a reload", async ({ page }) => {
  await signUpNewUser(page);

  await createGame(page, "Wingspan");
  await expect(page.getByRole("link", { name: "Wingspan" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Wingspan" })).toBeVisible();
});

test("a user only sees their own games", async ({ browser }) => {
  const alice = await browser.newPage();
  await signUpNewUser(alice);
  await createGame(alice, "Azul");
  await expect(alice.getByRole("link", { name: "Azul" })).toBeVisible();

  const bob = await browser.newPage();
  await signUpNewUser(bob);
  await expect(bob.getByText("0 games")).toBeVisible();
  await expect(bob.getByText("Azul")).toBeHidden();
});
