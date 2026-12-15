import * as z from "zod";

import type { BggBarcodeMatches } from "../bgg/catalog";
import { TtlCache } from "../cache";

/** GameUPC couldn't answer: it was overloaded, failed, or rejected our key. */
export class GameUpcUnavailableError extends Error {
  override name = "GameUpcUnavailableError";
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 1000;

export interface GameUpcClientOptions {
  // Production is https://api.gameupc.com/v1; https://api.gameupc.com/test works with the key
  // `test_test_test_test_test`, but its data is wiped from time to time
  baseUrl: string;
  apiKey: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  cacheTtlMs?: number;
  maxAttempts?: number;
}

// The parts of GET /upc/{barcode} we use (spec: https://gameupc.com/gameupc-oas.yaml)
const upcResponseSchema = z.object({
  // "verified" when people have confirmed which game the barcode is. Otherwise
  // "choose_from_bgg_info_or_search", with suggestions for the user to choose from
  bgg_info_status: z.string(),
  bgg_info: z
    .array(z.object({ id: z.number().int().positive(), confidence: z.number().optional() }))
    .default([]),
});

/**
 * Looks up which BoardGameGeek games a barcode belongs to, using GameUPC's crowdsourced database.
 *
 * Responses are cached in memory for a day; a barcode's suggestions only change as people vote.
 */
export class GameUpcClient {
  private readonly fetch: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly maxAttempts: number;
  private readonly cache: TtlCache<string, BggBarcodeMatches>;

  constructor(private readonly options: GameUpcClientOptions) {
    this.fetch = options.fetch ?? fetch;
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.maxAttempts = options.maxAttempts ?? 3;
    this.cache = new TtlCache({
      ttlMs: options.cacheTtlMs ?? DAY_MS,
      maxEntries: MAX_CACHE_ENTRIES,
      now: options.now,
    });
  }

  // `barcode` should already be normalised (see normalizeBarcode)
  async lookUp(barcode: string): Promise<BggBarcodeMatches> {
    const cached = this.cache.get(barcode);

    if (cached) {
      return cached;
    }

    const body = await this.get(`/upc/${encodeURIComponent(barcode)}`);
    const parsed = upcResponseSchema.safeParse(body);

    if (!parsed.success) {
      throw new GameUpcUnavailableError("Unexpected GameUPC response", { cause: parsed.error });
    }

    const { bgg_info_status: status, bgg_info: games } = parsed.data;
    const matches = {
      confirmed: status === "verified" && games.length > 0,
      // Most likely first. GameUPC already sorts them, but its spec doesn't promise to
      bggIds: games
        .slice()
        .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0))
        .map((game) => game.id),
    };

    this.cache.set(barcode, matches);

    return matches;
  }

  private async get(path: string): Promise<unknown> {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      let response: Response;

      try {
        response = await this.fetch(`${this.options.baseUrl}${path}`, {
          headers: { "x-api-key": this.options.apiKey },
        });
      } catch (error) {
        throw new GameUpcUnavailableError("Couldn't reach GameUPC", { cause: error });
      }

      if (response.ok) {
        try {
          return await response.json();
        } catch (error) {
          throw new GameUpcUnavailableError("GameUPC sent invalid JSON", { cause: error });
        }
      }

      // 429: overloaded. Back off and retry, as for server errors
      const retryable = response.status === 429 || response.status >= 500;

      if (!retryable || attempt === this.maxAttempts) {
        throw new GameUpcUnavailableError(`GameUPC responded with ${response.status}`);
      }

      await this.sleep(1000 * 2 ** (attempt - 1));
    }

    throw new GameUpcUnavailableError("GameUPC didn't respond");
  }
}
