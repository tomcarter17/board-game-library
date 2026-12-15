import { Hono } from "hono";
import { describe, expect, it, vi } from "vitest";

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
};

const catanResult: CatalogSearchResult = {
  catalogId: "13",
  name: "CATAN",
  yearPublished: 1995,
};

// Catan's box (UPC-A 029877030712), and a valid barcode for which the catalog is down
const CATAN_BARCODE = "029877030712";
const DOWN_BARCODE = "4002051693602";

const lookUpBarcode = vi.fn(async (barcode: string) => {
  if (barcode === DOWN_BARCODE) throw new CatalogUnavailableError("down");
  return barcode === CATAN_BARCODE ? [{ ...catanResult, match: "confirmed" as const }] : [];
});

const fakeCatalog: GameCatalog = {
  searchGames: async (query) =>
    query === "down" ? Promise.reject(new CatalogUnavailableError("down")) : [catanResult],
  lookUpBarcode,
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

  it("rejects a request with both a search and a barcode", async () => {
    const response = await request(
      fakeCatalog,
      `/catalog/games?search=catan&barcode=${CATAN_BARCODE}`,
    );

    expect(response.status).toBe(400);
  });

  it("looks up a barcode", async () => {
    const response = await request(fakeCatalog, `/catalog/games?barcode=${CATAN_BARCODE}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ ...catanResult, match: "confirmed" }]);
  });

  it("looks up a UPC-A barcode reported as EAN-13 by its 12 digits", async () => {
    const response = await request(fakeCatalog, `/catalog/games?barcode=0${CATAN_BARCODE}`);

    expect(await response.json()).toEqual([{ ...catanResult, match: "confirmed" }]);
    expect(lookUpBarcode).toHaveBeenLastCalledWith(CATAN_BARCODE);
  });

  it("returns no games for an unknown barcode", async () => {
    const response = await request(fakeCatalog, "/catalog/games?barcode=96385074");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("rejects invalid barcodes without looking them up", async () => {
    lookUpBarcode.mockClear();

    for (const barcode of ["abc", "12345", "029877030713", "0".repeat(40)]) {
      const response = await request(fakeCatalog, `/catalog/games?barcode=${barcode}`);
      expect(response.status, barcode).toBe(400);
    }
    expect(lookUpBarcode).not.toHaveBeenCalled();
  });

  it("returns 503 when barcode lookup is unavailable", async () => {
    expect((await request(fakeCatalog, `/catalog/games?barcode=${DOWN_BARCODE}`)).status).toBe(503);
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
