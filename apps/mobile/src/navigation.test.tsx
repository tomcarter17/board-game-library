import type { Game } from "@board-game-library/data";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderRouter, screen } from "vitest-expo/router";

const azul: Game = {
  id: "1",
  catalogId: null,
  name: "Azul",
  playCount: 3,
  minimumPlayers: 2,
  maximumPlayers: 4,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

// The games tab loads the user's games as soon as it opens
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json([azul])),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const tabs = [
  { path: "/", message: "Collection" },
  { path: "/groups", message: "Your groups will appear here." },
  { path: "/settings", message: "Your account settings will appear here." },
];

// Renders the real routes in src/app, so these catch a tab or route that's been moved or broken
describe("navigation", () => {
  it.each(tabs)("opens $path on its own tab", async ({ path, message }) => {
    await renderRouter("./src/app", { initialUrl: path });

    expect(screen).toHavePathname(path);
    expect(await screen.findByText(message)).toBeOnTheScreen();
    for (const other of tabs.filter((tab) => tab.path !== path)) {
      expect(screen.queryByText(other.message)).not.toBeOnTheScreen();
    }
  });
});
