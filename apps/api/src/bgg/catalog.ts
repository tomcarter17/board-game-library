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

// For comparing names: case, accents and punctuation don't matter
const normalize = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// BGG returns every match in alphabetical order, so a popular game can be far down the list (for
// "ticket to ride", Ticket to Ride itself was 137th of 207). Put exact matches first, then names
// that start with the query, then names with a word that does; otherwise keep BGG's order
export function rankByName<T extends { name: string }>(results: T[], query: string): T[] {
  const wanted = normalize(query);
  const rank = ({ name }: T) => {
    const normalized = normalize(name);

    if (normalized === wanted) return 0;
    if (normalized.startsWith(wanted)) return 1;
    if (` ${normalized}`.includes(` ${wanted}`)) return 2;
    return 3;
  };

  return results
    .map((result, index) => ({ result, index, rank: rank(result) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ result }) => result);
}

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
    // Name searches don't say how good a match each result is, so results carry no `match`
    return translateErrors(async () =>
      rankByName(await this.bgg.search(query), query)
        .slice(0, MAX_SEARCH_RESULTS)
        .map(({ bggId, name, yearPublished }) => ({
          catalogId: toCatalogId(bggId),
          name,
          yearPublished,
        })),
    );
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
