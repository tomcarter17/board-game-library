interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

export interface TtlCacheOptions {
  ttlMs: number;
  // To bound memory on a long-running instance. The oldest entry is dropped first
  maxEntries: number;
  now?: () => number;
}

/** An in-memory cache whose entries expire, for responses from external APIs. */
export class TtlCache<K, T> {
  private readonly entries = new Map<K, CacheEntry<T>>();
  private readonly now: () => number;

  constructor(private readonly options: TtlCacheOptions) {
    this.now = options.now ?? Date.now;
  }

  // undefined when there's no entry or it has expired, so don't cache undefined itself
  get(key: K): T | undefined {
    const entry = this.entries.get(key);

    if (!entry) {
      return undefined;
    }

    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }

    return entry.value;
  }

  set(key: K, value: T) {
    // Maps keep insertion order, so this drops the oldest entry
    if (!this.entries.has(key) && this.entries.size >= this.options.maxEntries) {
      this.entries.delete(this.entries.keys().next().value as K);
    }

    this.entries.set(key, { expiresAt: this.now() + this.options.ttlMs, value });
  }
}
