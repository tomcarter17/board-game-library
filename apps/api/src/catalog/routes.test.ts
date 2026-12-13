import { Hono } from "hono";
import { describe, expect, it } from "vitest";

import { createCatalogRoutes } from "./routes";
import {
  type CatalogGame,
  type CatalogSearchResult,
  CatalogUnavailableError,
  type GameCatalog,
} from "./types";

const catan: CatalogGame = {
  catalogId: "13",
  name: "CATAN",
  yearPublished: 1995,
  minimumPlayers: 3,
  maximumPlayers: 4,
  playingTimeMinutes: 120,
  minimumAge: 10,
  imageUrl: "https://example.com/catan.jpg",
  thumbnailUrl: "https://example.com/catan_t.jpg",
};

const catanResult: CatalogSearchResult = {
  catalogId: "13",
  name: "CATAN",
  yearPublished: 1995,
  thumbnailUrl: "https://example.com/catan_t.jpg",
};

const fakeCatalog: GameCatalog = {
  searchGames: async (query) =>
    query === "down" ? Promise.reject(new CatalogUnavailableError("down")) : [catanResult],
  getGame: async (catalogId) => (catalogId === "13" ? catan : undefined),
};

const request = (catalog: GameCatalog | null, path: string) =>
  new Hono().route("/catalog", createCatalogRoutes(catalog)).request(path);

describe("catalog routes", () => {
  it("searches games by name", async () => {
    const response = await request(fakeCatalog, "/catalog/games?search=catan");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([catanResult]);
  });

  it("rejects searches that are missing or too short", async () => {
    expect((await request(fakeCatalog, "/catalog/games")).status).toBe(400);
    expect((await request(fakeCatalog, "/catalog/games?search=c")).status).toBe(400);
  });

  it("returns a game's details", async () => {
    const response = await request(fakeCatalog, "/catalog/games/13");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(catan);
  });

  it("returns 404 for a game the catalog doesn't have", async () => {
    expect((await request(fakeCatalog, "/catalog/games/404")).status).toBe(404);
  });

  it("returns 503 when the catalog is unavailable", async () => {
    expect((await request(fakeCatalog, "/catalog/games?search=down")).status).toBe(503);
  });

  it("returns 503 when no catalog is configured", async () => {
    expect((await request(null, "/catalog/games?search=catan")).status).toBe(503);
  });
});
