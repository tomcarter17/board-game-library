import {
  type CatalogGame,
  type CatalogSearchResult,
  CatalogUnavailableError,
  type GameCatalog,
  MAX_POSSIBLE_BARCODE_MATCHES,
  MAX_SEARCH_RESULTS,
} from "../catalog/types";
import { GameUpcUnavailableError } from "../gameupc/client";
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

    if (error instanceof GameUpcUnavailableError) {
      throw new CatalogUnavailableError("GameUPC is unavailable", { cause: error });
    }

    throw error;
  }
}

/** The BGG games a barcode belongs to: one confirmed, or possible ones, most likely first. */
export interface BggBarcodeMatches {
  confirmed: boolean;
  bggIds: number[];
}

export interface BggBarcodeLookup {
  lookUp(barcode: string): Promise<BggBarcodeMatches>;
}

/** The game catalog, backed by BoardGameGeek. Barcodes are looked up with `barcodes`, if given. */
export class BggGameCatalog implements GameCatalog {
  constructor(
    private readonly bgg: BggClient,
    private readonly barcodes: BggBarcodeLookup | null = null,
  ) {}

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

  lookUpBarcode(barcode: string): Promise<CatalogSearchResult[]> {
    const { barcodes } = this;

    if (!barcodes) {
      return Promise.reject(new CatalogUnavailableError("Barcode lookup isn't configured"));
    }

    return translateErrors(async () => {
      const { confirmed, bggIds } = await barcodes.lookUp(barcode);
      const candidates = confirmed ? bggIds.slice(0, 1) : bggIds;

      // BGG has the authoritative names and years, and leaves out expansions, as search does. One
      // request covers GameUPC's (up to 15) suggestions, so expansions don't crowd out base games
      const games = new Map(
        (await this.bgg.getGames(candidates)).map((game) => [game.bggId, game]),
      );

      return candidates
        .flatMap((bggId) => {
          const game = games.get(bggId);

          return game
            ? {
                catalogId: toCatalogId(bggId),
                name: game.name,
                yearPublished: game.yearPublished,
                match: confirmed ? ("confirmed" as const) : ("possible" as const),
              }
            : [];
        })
        .slice(0, MAX_POSSIBLE_BARCODE_MATCHES);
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
