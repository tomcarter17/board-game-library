import type { Game } from "@board-game-library/data";
import { expect, it } from "vitest";

import { render } from "@/utils/test-utils";

import LibraryStats from "./library-stats";

const game = (name: string, playCount: number): Game => ({
  id: crypto.randomUUID(),
  catalogId: null,
  name,
  playCount,
  minimumPlayers: 1,
  maximumPlayers: 4,
  createdAt: new Date(2026, 11, 1).toISOString(),
  updatedAt: new Date(2026, 11, 1).toISOString(),
});

it("shows the game count, total plays and most played game", async () => {
  const { getByRole, getByText } = await render(
    <LibraryStats games={[game("Azul", 1), game("Catan", 3), game("Root", 2)]} />,
  );

  const values = getByRole("definition");
  await expect.element(values.nth(0)).toHaveTextContent("3");
  await expect.element(values.nth(1)).toHaveTextContent("6");
  await expect.element(values.nth(2)).toHaveTextContent("Catan");
  await expect.element(getByText("3 plays")).toBeVisible();
});

it("shows the first game when several tie for most played", async () => {
  const { getByText } = await render(<LibraryStats games={[game("Azul", 2), game("Catan", 2)]} />);

  await expect.element(getByText("Azul")).toBeVisible();
  await expect.element(getByText("Catan")).not.toBeInTheDocument();
});

it("shows no most played game when nothing has been played", async () => {
  const { getByText } = await render(<LibraryStats games={[game("Azul", 0)]} />);

  await expect.element(getByText("—")).toBeVisible();
  await expect.element(getByText("No plays logged yet")).toBeVisible();
});

it("shows empty stats for an empty library", async () => {
  const { getByRole, getByText } = await render(<LibraryStats games={[]} />);

  const values = getByRole("definition");
  await expect.element(values.nth(0)).toHaveTextContent("0");
  await expect.element(values.nth(1)).toHaveTextContent("0");
  await expect.element(getByText("No plays logged yet")).toBeVisible();
});
