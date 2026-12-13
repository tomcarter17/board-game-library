import { createGame } from "./helpers";
import { expect, test } from "./user-pool";

test("adds a game to the library, and it's still there after a reload", async ({ signedInAs }) => {
  const { page } = await signedInAs("libraryAdder");

  await createGame(page, "Wingspan");
  await expect(page.getByRole("link", { name: "Wingspan" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("link", { name: "Wingspan" })).toBeVisible();
});

test("a user only sees their own games", async ({ signedInAs }) => {
  const { page: alice } = await signedInAs("libraryAlice");
  await createGame(alice, "Azul");
  await expect(alice.getByRole("link", { name: "Azul" })).toBeVisible();

  const { page: bob } = await signedInAs("libraryBob");
  await expect(bob.getByText("0 games")).toBeVisible();
  await expect(bob.getByText("Azul")).toBeHidden();
});
