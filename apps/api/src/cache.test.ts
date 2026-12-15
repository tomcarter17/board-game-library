import { describe, expect, it } from "vitest";

import { TtlCache } from "./cache";

function setup(maxEntries = 10) {
  let now = 0;
  const cache = new TtlCache<string, number>({ ttlMs: 1000, maxEntries, now: () => now });

  return { cache, advance: (ms: number) => (now += ms) };
}

describe("TtlCache", () => {
  it("returns values until they expire", () => {
    const { cache, advance } = setup();

    cache.set("a", 1);
    advance(999);
    expect(cache.get("a")).toBe(1);

    advance(1);
    expect(cache.get("a")).toBeUndefined();
  });

  it("drops the oldest entry when full", () => {
    const { cache } = setup(2);

    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);

    expect([cache.get("a"), cache.get("b"), cache.get("c")]).toEqual([undefined, 2, 3]);
  });

  it("replaces an entry without dropping another", () => {
    const { cache } = setup(2);

    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("b", 3);

    expect([cache.get("a"), cache.get("b")]).toEqual([1, 3]);
  });
});
