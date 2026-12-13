import { describe, expect, it, vi } from "vitest";

import { CatalogUnavailableError } from "../catalog/types";
import { BggGameCatalog } from "./catalog";
import { type BggClient, BggUnavailableError } from "./client";
import type { BggGame } from "./parse";

const catan: BggGame = {
  bggId: 13,
  name: "CATAN",
  yearPublished: 1995,
  minimumPlayers: 3,
  maximumPlayers: 4,
  playingTimeMinutes: 120,
  minimumAge: 10,
  imageUrl: "https://example.com/catan.jpg",
  thumbnailUrl: "https://example.com/catan_t.jpg",
};

const fakeBgg = (overrides: Partial<BggClient> = {}): BggClient => ({
  search: async () => [{ bggId: 13, name: "CATAN", yearPublished: 1995 }],
  getGames: async (ids) => (ids.includes(13) ? [catan] : []),
  ...overrides,
});

describe("BggGameCatalog", () => {
  it("uses BGG IDs as catalog IDs", async () => {
    const catalog = new BggGameCatalog(fakeBgg());

    expect(await catalog.searchGames("catan")).toMatchObject([{ catalogId: "13" }]);
    expect(await catalog.getGame("13")).toMatchObject({ catalogId: "13", name: "CATAN" });
    expect(await catalog.getGame("14")).toBeUndefined();
  });

  it("adds thumbnails to search results, keeping BGG's order", async () => {
    const catalog = new BggGameCatalog(
      fakeBgg({
        search: async () => [
          { bggId: 13, name: "CATAN", yearPublished: 1995 },
          { bggId: 14, name: "Gone From BGG", yearPublished: null },
        ],
      }),
    );

    expect(await catalog.searchGames("catan")).toEqual([
      {
        catalogId: "13",
        name: "CATAN",
        yearPublished: 1995,
        thumbnailUrl: "https://example.com/catan_t.jpg",
      },
      { catalogId: "14", name: "Gone From BGG", yearPublished: null, thumbnailUrl: null },
    ]);
  });

  it("returns at most 20 results, fetching their details in one go", async () => {
    const getGames = vi.fn(async (_ids: number[]) => []);
    const catalog = new BggGameCatalog(
      fakeBgg({
        search: async () =>
          Array.from({ length: 30 }, (_, index) => ({
            bggId: index + 1,
            name: `Game ${index + 1}`,
            yearPublished: null,
          })),
        getGames,
      }),
    );

    expect(await catalog.searchGames("game")).toHaveLength(20);
    expect(getGames).toHaveBeenCalledTimes(1);
    expect(getGames.mock.calls[0]?.[0]).toHaveLength(20);
  });

  it("doesn't call BGG for IDs that can't be BGG IDs", async () => {
    const getGames = vi.fn(async () => []);
    const catalog = new BggGameCatalog(fakeBgg({ getGames }));

    for (const id of ["abc", "0", "-1", "1.5", "013", "99999999999999999999"]) {
      expect(await catalog.getGame(id)).toBeUndefined();
    }
    expect(getGames).not.toHaveBeenCalled();
  });

  it("reports BGG being unavailable as the catalog being unavailable", async () => {
    const catalog = new BggGameCatalog(
      fakeBgg({ search: () => Promise.reject(new BggUnavailableError("down")) }),
    );

    await expect(catalog.searchGames("catan")).rejects.toBeInstanceOf(CatalogUnavailableError);
  });
});
