import {
  type CatalogGame,
  type CatalogSearchResult,
  CatalogUnavailableError,
  type GameCatalog,
  MAX_SEARCH_RESULTS,
} from "../catalog/types";
import { type BggClient, BggUnavailableError } from "./client";
import type { BggGame } from "./parse";

// Catalog IDs are BGG IDs as strings
const toCatalogId = (bggId: number) => String(bggId);

const toBggId = (catalogId: string) => {
  const bggId = Number(catalogId);
  return /^[1-9]\d*$/.test(catalogId) && Number.isSafeInteger(bggId) ? bggId : undefined;
};

const toCatalogGame = ({ bggId, ...game }: BggGame): CatalogGame => ({
  catalogId: toCatalogId(bggId),
  ...game,
});

async function translateErrors<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof BggUnavailableError) {
      throw new CatalogUnavailableError("BoardGameGeek is unavailable", { cause: error });
    }

    throw error;
  }
}

/** The game catalog, backed by BoardGameGeek. */
export class BggGameCatalog implements GameCatalog {
  constructor(private readonly bgg: BggClient) {}

  searchGames(query: string): Promise<CatalogSearchResult[]> {
    return translateErrors(async () => {
      const results = (await this.bgg.search(query)).slice(0, MAX_SEARCH_RESULTS);

      // BGG's search has no images, so fetch the results' details too (one request for up to 20
      // games, and cached). Name searches don't say how good a match each result is
      const games = await this.bgg.getGames(results.map((result) => result.bggId));
      const thumbnails = new Map(games.map((game) => [game.bggId, game.thumbnailUrl]));

      return results.map(({ bggId, name, yearPublished }) => ({
        catalogId: toCatalogId(bggId),
        name,
        yearPublished,
        thumbnailUrl: thumbnails.get(bggId) ?? null,
      }));
    });
  }

  getGame(catalogId: string) {
    const bggId = toBggId(catalogId);

    if (bggId === undefined) {
      return Promise.resolve(undefined);
    }

    return translateErrors(async () => {
      const [game] = await this.bgg.getGames([bggId]);
      return game && toCatalogGame(game);
    });
  }
}
