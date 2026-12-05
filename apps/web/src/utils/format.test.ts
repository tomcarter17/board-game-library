import { expect, it } from "vitest";

import { formatPlayers, pluralize } from "./format";

it("pluralizes words unless the count is one", () => {
  expect(pluralize(0, "play")).toBe("0 plays");
  expect(pluralize(1, "play")).toBe("1 play");
  expect(pluralize(2, "play")).toBe("2 plays");
});

it("formats a fixed player count", () => {
  expect(formatPlayers({ minimumPlayers: 1, maximumPlayers: 1 })).toBe("1 player");
  expect(formatPlayers({ minimumPlayers: 2, maximumPlayers: 2 })).toBe("2 players");
});

it("formats a player range", () => {
  expect(formatPlayers({ minimumPlayers: 2, maximumPlayers: 4 })).toBe("2–4 players");
});
