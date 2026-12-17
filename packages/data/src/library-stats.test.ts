import { expect, it } from "vitest";

import { getLibraryStats } from "./library-stats";

const game = (name: string, playCount: number) => ({ name, playCount });

it("has no plays and no most played game for an empty library", () => {
  expect(getLibraryStats([])).toEqual({ totalPlays: 0, mostPlayed: undefined });
});

it("adds up the plays and picks the most played game", () => {
  const catan = game("Catan", 3);
  const azul = game("Azul", 7);

  expect(getLibraryStats([catan, azul, game("Root", 0)])).toEqual({
    totalPlays: 10,
    mostPlayed: azul,
  });
});

it("doesn't count a game with no plays as the most played", () => {
  expect(getLibraryStats([game("Catan", 0), game("Azul", 0)]).mostPlayed).toBeUndefined();
});

it("keeps the first game when two tie", () => {
  const catan = game("Catan", 4);

  expect(getLibraryStats([catan, game("Azul", 4)]).mostPlayed).toBe(catan);
});
