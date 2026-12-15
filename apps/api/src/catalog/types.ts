// A catalog of published games, used to fill in the add-game form. Routes depend only on this, so
// the source behind it (currently BoardGameGeek, see src/bgg) stays an implementation detail

// How sure a lookup is that a result is the game the user has. Name searches don't say; a barcode
// lookup can return a confirmed match, or several possible ones for the user to choose from
export type CatalogMatch = "confirmed" | "possible";

interface CatalogGameSummary {
  // Opaque to clients: identifies the game within the catalog
  catalogId: string;
  name: string;
  yearPublished: number | null;
}

export interface CatalogSearchResult extends CatalogGameSummary {
  match?: CatalogMatch;
}

export interface CatalogGame extends CatalogGameSummary {
  // null when the catalog doesn't know
  minimumPlayers: number | null;
  maximumPlayers: number | null;
  playingTimeMinutes: number | null;
  minimumAge: number | null;
}

// The most results a search returns
export const MAX_SEARCH_RESULTS = 20;
// The most possible matches a barcode lookup returns. Past the first few they're rarely right
export const MAX_POSSIBLE_BARCODE_MATCHES = 5;

export interface GameCatalog {
  searchGames(query: string): Promise<CatalogSearchResult[]>;
  // Games whose box has this barcode (normalised by normalizeBarcode), each with a `match`: one
  // confirmed match, or possible ones, most likely first. Empty when the barcode is unknown
  lookUpBarcode(barcode: string): Promise<CatalogSearchResult[]>;
  // undefined when the catalog has no game with that ID
  getGame(catalogId: string): Promise<CatalogGame | undefined>;
}

/** The catalog couldn't answer right now (it's down, rate-limiting us, or not configured). */
export class CatalogUnavailableError extends Error {
  override name = "CatalogUnavailableError";
}
