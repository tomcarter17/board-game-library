import { expect, it } from "vitest";

import type { Game } from "@/api/games";

import { getLibraryStats } from "./library-stats";

function makeGame(name: string, playCount: number): Game {
  return {
    id: name,
    name,
    playCount,
    minimumPlayers: 1,
    maximumPlayers: 4,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
  };
}

it("returns empty stats for an empty library", () => {
  expect(getLibraryStats([])).toEqual({ gameCount: 0, totalPlays: 0, mostPlayed: undefined });
});

it("totals plays and finds the most played game", () => {
  const catan = makeGame("Catan", 3);
  const stats = getLibraryStats([makeGame("Azul", 1), catan, makeGame("Root", 2)]);

  expect(stats).toEqual({ gameCount: 3, totalPlays: 6, mostPlayed: catan });
});

it("has no most played game when nothing has been played", () => {
  expect(getLibraryStats([makeGame("Azul", 0)]).mostPlayed).toBeUndefined();
});
