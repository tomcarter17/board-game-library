import { describe, expect, it } from "vitest";

import { emptySearchXml, errorXml, searchXml, thingXml } from "./fixtures";
import { BggResponseError, parseGames, parseSearchResults } from "./parse";

describe("parseSearchResults", () => {
  it("reads IDs, names and years, decoding entities", () => {
    expect(parseSearchResults(searchXml)).toEqual([
      {
        bggId: 134277,
        name: "The 7 Wonders of Catan (fan expansion for Catan)",
        yearPublished: 2012,
      },
      { bggId: 5824, name: "Barna fra Catan", yearPublished: 2003 },
      { bggId: 13, name: "Catan", yearPublished: 1995 },
      { bggId: 17419, name: "Catan 3D Collector's Edition", yearPublished: 2005 },
      { bggId: 278, name: "Catan Card Game", yearPublished: 1996 },
      { bggId: 21817, name: "Catan Card Game: Artisans & Benefactors", yearPublished: 2006 },
    ]);
  });

  it("returns no results for an empty search", () => {
    expect(parseSearchResults(emptySearchXml)).toEqual([]);
  });

  it("throws on an error document", () => {
    expect(() => parseSearchResults(errorXml)).toThrow(BggResponseError);
  });
});

describe("parseGames", () => {
  it("reads the details used to fill in a game, preferring the primary name", () => {
    expect(parseGames(thingXml)[0]).toEqual({
      bggId: 13,
      name: "Catan",
      yearPublished: 1995,
      minimumPlayers: 3,
      maximumPlayers: 4,
      playingTimeMinutes: 120,
      minimumAge: 10,
    });
  });

  it("treats BGG's zeros as unknown", () => {
    expect(parseGames(thingXml)[1]).toEqual({
      bggId: 12345,
      name: "Rock 'n' Roll Prototype",
      yearPublished: null,
      minimumPlayers: null,
      maximumPlayers: null,
      playingTimeMinutes: null,
      minimumAge: null,
    });
  });
});
