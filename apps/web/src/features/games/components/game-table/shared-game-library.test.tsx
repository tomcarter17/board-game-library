import type { Game } from "@board-game-library/data";
import { GameLibrary } from "@board-game-library/ui";
import { expect, it } from "vitest";

import { render } from "@/utils/test-utils";

import "@/styles.css";

const icons = { games: null, plays: null, mostPlayed: null };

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

it("styles muted text inside a card with the theme's muted colour", async () => {
  const { getByText } = await render(<GameLibrary games={[]} icons={icons} />);

  // --color-muted-foreground in light mode
  await expect.element(getByText("Total plays")).toHaveStyle({ color: "rgb(82, 82, 91)" });
});
