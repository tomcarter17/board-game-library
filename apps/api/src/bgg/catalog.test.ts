import { describe, expect, it, vi } from "vitest";

import { CatalogUnavailableError } from "../catalog/types";
import { BggGameCatalog, rankByName } from "./catalog";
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

  it("searches by name alone, without fetching each result's details", async () => {
    const getGames = vi.fn(async (_ids: number[]) => []);
    const catalog = new BggGameCatalog(fakeBgg({ getGames }));

    expect(await catalog.searchGames("catan")).toEqual([
      { catalogId: "13", name: "CATAN", yearPublished: 1995 },
    ]);
    expect(getGames).not.toHaveBeenCalled();
  });

  it("puts the closest matches first, as BGG lists every match alphabetically", async () => {
    const catalog = new BggGameCatalog(
      fakeBgg({
        search: async () =>
          [
            "First Class: All Aboard the Ticket to Ride",
            "Ticket to Ride: Europe",
            "Ticket to Ride",
          ].map((name, index) => ({ bggId: index + 1, name, yearPublished: null })),
      }),
    );

    expect((await catalog.searchGames("ticket to ride")).map((result) => result.name)).toEqual([
      "Ticket to Ride",
      "Ticket to Ride: Europe",
      "First Class: All Aboard the Ticket to Ride",
    ]);
  });

  it("returns the 20 closest matches, however many BGG returns", async () => {
    const catalog = new BggGameCatalog(
      fakeBgg({
        // The match BGG lists last is the one wanted
        search: async () =>
          Array.from({ length: 200 }, (_, index) => ({
            bggId: index + 1,
            name: index === 199 ? "Azul" : `A Game With Azul ${index + 1}`,
            yearPublished: null,
          })),
      }),
    );

    const results = await catalog.searchGames("azul");

    expect(results).toHaveLength(20);
    expect(results[0]?.name).toBe("Azul");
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

describe("rankByName", () => {
  const names = (results: { name: string }[]) => results.map((result) => result.name);

  it("ignores case, accents and punctuation", () => {
    const results = [{ name: "Les Colons de Catane" }, { name: "CATAN" }, { name: "Catán!" }];

    expect(names(rankByName(results, "catan"))).toEqual([
      "CATAN",
      "Catán!",
      "Les Colons de Catane",
    ]);
  });

  it("ranks a word starting with the query above a match inside a word", () => {
    const results = [{ name: "Scatan" }, { name: "Big Catan" }];

    expect(names(rankByName(results, "catan"))).toEqual(["Big Catan", "Scatan"]);
  });
});
