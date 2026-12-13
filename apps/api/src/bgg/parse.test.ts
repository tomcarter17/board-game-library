import { describe, expect, it } from "vitest";

import { emptySearchXml, errorXml, searchXml, thingXml } from "./fixtures";
import { BggResponseError, parseGames, parseSearchResults } from "./parse";

describe("parseSearchResults", () => {
  it("reads IDs, names and years, decoding entities", () => {
    expect(parseSearchResults(searchXml)).toEqual([
      { bggId: 13, name: "CATAN", yearPublished: 1995 },
      { bggId: 926, name: "Catan: Cities & Knights", yearPublished: 1998 },
      { bggId: 999999, name: "Catan Fan Game", yearPublished: null },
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
      name: "CATAN",
      yearPublished: 1995,
      minimumPlayers: 3,
      maximumPlayers: 4,
      playingTimeMinutes: 120,
      minimumAge: 10,
      imageUrl: "https://cf.geekdo-images.com/catan.jpg",
      thumbnailUrl: "https://cf.geekdo-images.com/catan_t.jpg",
    });
  });

  it("treats BGG's zeros and missing images as unknown", () => {
    expect(parseGames(thingXml)[1]).toEqual({
      bggId: 12345,
      name: "Rock 'n' Roll Prototype",
      yearPublished: null,
      minimumPlayers: null,
      maximumPlayers: null,
      playingTimeMinutes: null,
      minimumAge: null,
      imageUrl: null,
      thumbnailUrl: null,
    });
  });
});
