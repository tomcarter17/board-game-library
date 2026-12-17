import type { GroupGame } from "@board-game-library/data";
import { expect, it } from "vitest";

import { renderWithRouter } from "@/utils/test-utils";

import GroupLibrary from "./group-library";

const game = (overrides: Partial<GroupGame>): GroupGame => ({
  id: crypto.randomUUID(),
  name: "Catan",
  minimumPlayers: 3,
  maximumPlayers: 4,
  owner: { id: "alice-id", username: "alice" },
  sharedAt: new Date(2026, 11, 1).toISOString(),
  ...overrides,
});

it("shows each game with its player count and owner", async () => {
  const { getByRole } = await renderWithRouter(
    <GroupLibrary
      currentUsername="carol"
      games={[
        game({ name: "Azul", minimumPlayers: 2 }),
        game({ owner: { id: "b", username: "bob" } }),
      ]}
    />,
  );

  const items = getByRole("listitem");
  await expect.element(items.nth(0).getByText("Azul")).toBeVisible();
  await expect.element(items.nth(0).getByText("2–4 players")).toBeVisible();
  await expect.element(items.nth(0).getByText("alice")).toBeVisible();
  await expect.element(items.nth(1).getByText("Catan")).toBeVisible();
  await expect.element(items.nth(1).getByText("bob")).toBeVisible();
});

it("links only the signed-in user's own games, ignoring case", async () => {
  const own = game({ name: "Azul", owner: { id: "b", username: "bob" } });
  const { getByRole } = await renderWithRouter(
    <GroupLibrary currentUsername="BOB" games={[own, game({ name: "Catan" })]} />,
  );

  await expect
    .element(getByRole("link", { name: "Azul" }))
    .toHaveAttribute("href", `/games/${own.id}`);
  await expect.element(getByRole("listitem").nth(0).getByText("Yours")).toBeVisible();
  await expect.element(getByRole("link", { name: "Catan" })).not.toBeInTheDocument();
});

it("says when no games have been shared", async () => {
  const { getByText } = await renderWithRouter(<GroupLibrary games={[]} />);

  await expect.element(getByText("No games shared yet")).toBeVisible();
});
