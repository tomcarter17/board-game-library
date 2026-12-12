import { expect, it } from "vitest";

import { formatPlayers } from "./format";

it("formats a fixed player count", () => {
  expect(formatPlayers({ minimumPlayers: 1, maximumPlayers: 1 })).toBe("1 player");
  expect(formatPlayers({ minimumPlayers: 2, maximumPlayers: 2 })).toBe("2 players");
});

it("formats a player range", () => {
  expect(formatPlayers({ minimumPlayers: 2, maximumPlayers: 4 })).toBe("2–4 players");
});
