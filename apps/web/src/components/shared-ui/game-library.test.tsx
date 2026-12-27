import type { Game } from "@board-game-library/data";
import { GameLibrary } from "@board-game-library/ui";
import { expect, it } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const icons = { games: null, plays: null, mostPlayed: null, empty: null };

const game = (name: string, playCount: number): Game => ({
  id: name,
  catalogId: null,
  name,
  playCount,
  minimumPlayers: 2,
  maximumPlayers: 4,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
});

it("lists each game, with a link the app supplies", async () => {
  const { getByRole } = await render(
    <GameLibrary
      games={[game("Azul", 1), game("Root", 3)]}
      icons={icons}
      renderGameLink={({ id }, name) => <a href={`/games/${id}`}>{name}</a>}
    />,
  );

  const row = getByRole("listitem").nth(1);
  await expect.element(row.getByText("2–4 players")).toBeVisible();
  await expect.element(row.getByText("3 plays")).toBeVisible();
  await expect.element(getByRole("link", { name: "Root" })).toHaveAttribute("href", "/games/Root");
});

it("cuts a long name short instead of running under the play count", async () => {
  const name = "A very long board game name ".repeat(10).trim();
  const { getByRole } = await render(
    <GameLibrary
      games={[game(name, 1)]}
      icons={icons}
      renderGameLink={(_game, text) => <a href="/games/1">{text}</a>}
    />,
  );

  const link = getByRole("link").getByText(name).element().getBoundingClientRect();
  const plays = getByRole("listitem").getByText("1 play").element().getBoundingClientRect();
  expect(link.right).toBeLessThanOrEqual(plays.left);
});

it("shows the library's stats", async () => {
  const { getByText } = await render(
    <GameLibrary games={[game("Azul", 1), game("Root", 3)]} icons={icons} />,
  );

  // Each value comes straight after its label
  const stat = (label: string) => getByText(label).element().nextElementSibling;
  expect(stat("Games in library")).toHaveTextContent("2");
  expect(stat("Total plays")).toHaveTextContent("4");
  expect(stat("Most played")).toHaveTextContent("Root");
});

it("says so when nothing has been played", async () => {
  const { getByText } = await render(<GameLibrary games={[game("Azul", 0)]} icons={icons} />);

  await expect.element(getByText("No plays logged yet")).toBeVisible();
});

it("styles muted text inside a card with the theme's muted colour", async () => {
  const { getByText } = await render(<GameLibrary games={[]} icons={icons} />);

  // --color-muted-foreground in light mode
  await expect.element(getByText("Total plays")).toHaveStyle({ color: "rgb(82, 82, 91)" });
});
