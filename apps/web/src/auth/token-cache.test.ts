import { describe, expect, it, vi } from "vitest";

import { createTokenCache, getTokenExpiry } from "./token-cache";

const base64Url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Unsigned, which is fine: the cache only reads `exp`
const makeToken = (expSeconds: number) =>
  `${base64Url({ alg: "EdDSA" })}.${base64Url({ sub: "user-1", exp: expSeconds })}.signature`;

describe("getTokenExpiry", () => {
  it("reads exp in milliseconds", () => {
    expect(getTokenExpiry(makeToken(1_700_000_000))).toBe(1_700_000_000_000);
  });

  it.each(["", "not-a-jwt", "a.%%%.c", `x.${base64Url({ sub: "user-1" })}.y`])(
    "returns undefined for %j",
    (token) => {
      expect(getTokenExpiry(token)).toBeUndefined();
    },
  );
});

describe("createTokenCache", () => {
  const nowMs = 1_700_000_000_000;
  const now = () => nowMs;

  it("reuses a token that isn't close to expiring", async () => {
    const token = makeToken(nowMs / 1000 + 900);
    const fetchToken = vi.fn().mockResolvedValue(token);
    const cache = createTokenCache(fetchToken, now);

    expect(await cache.get()).toBe(token);
    expect(await cache.get()).toBe(token);
    expect(fetchToken).toHaveBeenCalledTimes(1);
  });

  it("refetches a token within a minute of expiring", async () => {
    const fetchToken = vi.fn().mockResolvedValue(makeToken(nowMs / 1000 + 30));
    const cache = createTokenCache(fetchToken, now);

    await cache.get();
    await cache.get();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });

  it("shares one fetch between concurrent callers", async () => {
    const fetchToken = vi.fn().mockResolvedValue(makeToken(nowMs / 1000 + 900));
    const cache = createTokenCache(fetchToken, now);

    await Promise.all([cache.get(), cache.get(), cache.get()]);
    expect(fetchToken).toHaveBeenCalledTimes(1);
  });

  it("doesn't cache a missing token", async () => {
    const fetchToken = vi.fn().mockResolvedValue(null);
    const cache = createTokenCache(fetchToken, now);

    expect(await cache.get()).toBeNull();
    await cache.get();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });

  it("refetches after clear", async () => {
    const fetchToken = vi.fn().mockResolvedValue(makeToken(nowMs / 1000 + 900));
    const cache = createTokenCache(fetchToken, now);

    await cache.get();
    cache.clear();
    await cache.get();
    expect(fetchToken).toHaveBeenCalledTimes(2);
  });
});
