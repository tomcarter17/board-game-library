import { describe, expect, it, vi } from "vitest";

import { CatalogUnavailableError } from "../catalog/types";
import { GameUpcUnavailableError } from "../gameupc/client";
import { type BggBarcodeMatches, BggGameCatalog, rankByName } from "./catalog";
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

describe("BggGameCatalog barcode lookups", () => {
  const game = (bggId: number, name: string, yearPublished: number | null = null): BggGame => ({
    bggId,
    name,
    yearPublished,
    minimumPlayers: null,
    maximumPlayers: null,
    playingTimeMinutes: null,
    minimumAge: null,
  });
  // 325 (Seafarers) is an expansion, so BGG's details leave it out, as for searches
  const games = [
    game(13, "Catan", 1995),
    game(27710, "Catan Dice Game", 2007),
    game(278, "Catan Card Game"),
  ];
  const bgg = fakeBgg({ getGames: async (ids) => games.filter((g) => ids.includes(g.bggId)) });
  const barcodes = (matches: BggBarcodeMatches) => ({ lookUp: vi.fn(async () => matches) });

  it("returns a confirmed match with BGG's name and year", async () => {
    const catalog = new BggGameCatalog(bgg, barcodes({ confirmed: true, bggIds: [13] }));

    expect(await catalog.lookUpBarcode("029877030712")).toEqual([
      { catalogId: "13", name: "Catan", yearPublished: 1995, match: "confirmed" },
    ]);
  });

  it("returns possible matches in order, leaving out expansions", async () => {
    const catalog = new BggGameCatalog(
      bgg,
      barcodes({ confirmed: false, bggIds: [325, 13, 27710, 278] }),
    );

    expect(await catalog.lookUpBarcode("029877030736")).toEqual([
      { catalogId: "13", name: "Catan", yearPublished: 1995, match: "possible" },
      { catalogId: "27710", name: "Catan Dice Game", yearPublished: 2007, match: "possible" },
      { catalogId: "278", name: "Catan Card Game", yearPublished: null, match: "possible" },
    ]);
  });

  it("returns at most 5 possible matches, fetching their details in one go", async () => {
    const getGames = vi.fn(async (ids: number[]) => ids.map((id) => game(id, `Game ${id}`)));
    const bggIds = Array.from({ length: 15 }, (_, index) => index + 1);
    const catalog = new BggGameCatalog(
      fakeBgg({ getGames }),
      barcodes({ confirmed: false, bggIds }),
    );

    const results = await catalog.lookUpBarcode("4002051693602");

    expect(results.map((result) => result.catalogId)).toEqual(["1", "2", "3", "4", "5"]);
    expect(getGames).toHaveBeenCalledExactlyOnceWith(bggIds);
  });

  it("returns nothing for an unknown barcode, or a confirmed expansion", async () => {
    const unknown = new BggGameCatalog(bgg, barcodes({ confirmed: false, bggIds: [] }));
    const expansion = new BggGameCatalog(bgg, barcodes({ confirmed: true, bggIds: [325] }));

    expect(await unknown.lookUpBarcode("3558380025169")).toEqual([]);
    expect(await expansion.lookUpBarcode("029877030736")).toEqual([]);
  });

  it("is unavailable without a barcode lookup, or when GameUPC is down", async () => {
    const down = new BggGameCatalog(bgg, {
      lookUp: () => Promise.reject(new GameUpcUnavailableError("down")),
    });

    await expect(new BggGameCatalog(bgg).lookUpBarcode("029877030712")).rejects.toBeInstanceOf(
      CatalogUnavailableError,
    );
    await expect(down.lookUpBarcode("029877030712")).rejects.toBeInstanceOf(
      CatalogUnavailableError,
    );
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
