import { type BggGame, type BggSearchResult, parseGames, parseSearchResults } from "./parse";

export interface BggClient {
  // Base games only, in BGG's (alphabetical) order
  search(query: string): Promise<BggSearchResult[]>;
  // Games BGG doesn't have, and expansions, are left out, so the result may be shorter than `bggIds`
  getGames(bggIds: number[]): Promise<BggGame[]>;
}

/** BGG couldn't answer: it kept the request queued, rate-limited us, or failed. */
export class BggUnavailableError extends Error {
  override name = "BggUnavailableError";
}

// The `thing` endpoint accepts at most 20 IDs per request
const MAX_IDS_PER_REQUEST = 20;
const DAY_MS = 24 * 60 * 60 * 1000;
// Per cache, to bound memory on a long-running instance
const MAX_CACHE_ENTRIES = 1000;

export interface BggApiClientOptions {
  // Token of the app registered at https://boardgamegeek.com/applications
  token: string;
  baseUrl?: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  cacheTtlMs?: number;
  maxAttempts?: number;
}

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

/**
 * Calls BGG's XML API2 from the server, so the token never reaches the app.
 *
 * Responses are cached in memory, as BGG asks. On Vercel each instance has its own cache, so a
 * shared cache (e.g. a `bgg_games` table) is the next step if we hit rate limits.
 */
export class BggApiClient implements BggClient {
  private readonly baseUrl: string;
  private readonly fetch: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly now: () => number;
  private readonly cacheTtlMs: number;
  private readonly maxAttempts: number;
  private readonly searches = new Map<string, CacheEntry<BggSearchResult[]>>();
  // null records that BGG has no game with that ID, so we don't ask again
  private readonly games = new Map<number, CacheEntry<BggGame | null>>();

  constructor(private readonly options: BggApiClientOptions) {
    this.baseUrl = options.baseUrl ?? "https://boardgamegeek.com/xmlapi2";
    this.fetch = options.fetch ?? fetch;
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.now = options.now ?? Date.now;
    this.cacheTtlMs = options.cacheTtlMs ?? DAY_MS;
    this.maxAttempts = options.maxAttempts ?? 4;
  }

  async search(query: string): Promise<BggSearchResult[]> {
    const key = query.trim().toLowerCase();
    const cached = this.fromCache(this.searches, key);

    if (cached) {
      return cached;
    }

    // Searching for `boardgame` also returns expansions, and results don't say which is which. So
    // search expansions too and leave those out (sequentially, as BGG asks)
    const games = await this.searchType(key, "boardgame");
    const expansions = new Set(
      (await this.searchType(key, "boardgameexpansion")).map((result) => result.bggId),
    );
    const results = games.filter((result) => !expansions.has(result.bggId));

    this.toCache(this.searches, key, results);

    return results;
  }

  async getGames(bggIds: number[]): Promise<BggGame[]> {
    const ids = [...new Set(bggIds)];
    const missing = ids.filter((id) => this.fromCache(this.games, id) === undefined);

    for (let start = 0; start < missing.length; start += MAX_IDS_PER_REQUEST) {
      const chunk = missing.slice(start, start + MAX_IDS_PER_REQUEST);
      const params = new URLSearchParams({ id: chunk.join(","), type: "boardgame" });
      const found = new Map(
        parseGames(await this.get(`/thing?${params.toString()}`)).map((game) => [game.bggId, game]),
      );

      for (const id of chunk) {
        this.toCache(this.games, id, found.get(id) ?? null);
      }
    }

    return ids.flatMap((id) => this.fromCache(this.games, id) ?? []);
  }

  private async searchType(query: string, type: string) {
    const params = new URLSearchParams({ query, type });
    return parseSearchResults(await this.get(`/search?${params.toString()}`));
  }

  private async get(path: string): Promise<string> {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      let response: Response;

      try {
        response = await this.fetch(`${this.baseUrl}${path}`, {
          headers: { Authorization: `Bearer ${this.options.token}` },
        });
      } catch (error) {
        throw new BggUnavailableError("Couldn't reach BGG", { cause: error });
      }

      if (response.ok && response.status !== 202) {
        return response.text();
      }

      // 202: BGG queued the request and wants us to ask again. 429/5xx: back off and retry
      const retryable =
        response.status === 202 || response.status === 429 || response.status >= 500;

      if (!retryable || attempt === this.maxAttempts) {
        throw new BggUnavailableError(`BGG responded with ${response.status}`);
      }

      await this.sleep(this.retryDelayMs(response, attempt));
    }

    throw new BggUnavailableError("BGG didn't respond");
  }

  private retryDelayMs(response: Response, attempt: number) {
    const retryAfter = Number(response.headers.get("Retry-After"));

    if (retryAfter > 0) {
      return retryAfter * 1000;
    }

    // BGG suggests about 5 seconds between requests
    return response.status === 202 ? 2000 : 5000 * 2 ** (attempt - 1);
  }

  private fromCache<K, T>(cache: Map<K, CacheEntry<T>>, key: K): T | undefined {
    const entry = cache.get(key);

    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt <= this.now()) {
      cache.delete(key);
      return undefined;
    }

    return entry.value;
  }

  private toCache<K, T>(cache: Map<K, CacheEntry<T>>, key: K, value: T) {
    // Maps keep insertion order, so this drops the oldest entry
    if (cache.size >= MAX_CACHE_ENTRIES) {
      cache.delete(cache.keys().next().value as K);
    }

    cache.set(key, { expiresAt: this.now() + this.cacheTtlMs, value });
  }
}
