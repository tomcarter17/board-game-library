import { describe, expect, it, vi } from "vitest";

import { BggApiClient, BggUnavailableError } from "./client";
import { emptySearchXml, expansionSearchXml, searchXml, thingXml } from "./fixtures";

const thingsXml = (ids: number[]) =>
  `<items>${ids.map((id) => `<item type="boardgame" id="${id}"><name type="primary" value="Game ${id}"/></item>`).join("")}</items>`;

function setup(responses: (() => Response)[]) {
  const queue = [...responses];
  const fetch = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
    const next = queue.shift();
    if (!next) throw new Error("Unexpected request");
    return next();
  });
  const sleep = vi.fn(async (_ms: number) => {});
  let now = 0;
  const client = new BggApiClient({
    token: "secret",
    fetch: fetch as unknown as typeof globalThis.fetch,
    sleep,
    now: () => now,
    cacheTtlMs: 1000,
  });

  return {
    client,
    fetch,
    sleep,
    advance: (ms: number) => (now += ms),
    url: (call: number) => new URL(fetch.mock.calls[call]?.[0] as string),
  };
}

const ok = (body: string) => () => new Response(body, { status: 200 });
const status =
  (code: number, headers: Record<string, string> = {}) =>
  () =>
    new Response("", { status: code, headers });

describe("BggApiClient", () => {
  it("sends the token as a bearer token", async () => {
    const { client, fetch, url } = setup([ok(searchXml), ok(emptySearchXml)]);

    await client.search("Catan");

    expect(url(0).pathname).toBe("/xmlapi2/search");
    expect(url(0).searchParams.get("query")).toBe("catan");
    expect(fetch.mock.calls[0]?.[1]?.headers).toEqual({ Authorization: "Bearer secret" });
  });

  it("leaves expansions out of searches", async () => {
    const { client, url } = setup([ok(searchXml), ok(expansionSearchXml)]);

    const results = await client.search("catan");

    expect(url(0).searchParams.get("type")).toBe("boardgame");
    expect(url(1).searchParams.get("type")).toBe("boardgameexpansion");
    expect(results.map((result) => result.bggId)).toEqual([5824, 13, 17419, 278]);
  });

  it("caches searches until they expire", async () => {
    const { client, fetch, advance } = setup([
      ok(searchXml),
      ok(expansionSearchXml),
      ok(searchXml),
      ok(expansionSearchXml),
    ]);

    await client.search("Catan");
    await client.search(" catan ");
    expect(fetch).toHaveBeenCalledTimes(2);

    advance(1000);
    await client.search("catan");
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("fetches only uncached games, at most 20 per request, and remembers missing ones", async () => {
    const ids = Array.from({ length: 25 }, (_, index) => index + 1);
    // ID 25 doesn't exist on BGG
    const { client, fetch, url } = setup([
      ok(thingsXml(ids.slice(0, 20))),
      ok(thingsXml([21, 22, 23, 24])),
    ]);

    const games = await client.getGames(ids);

    expect(games.map((game) => game.bggId)).toEqual(ids.slice(0, 24));
    expect(url(0).searchParams.get("id")?.split(",")).toHaveLength(20);
    expect(url(1).searchParams.get("id")).toBe("21,22,23,24,25");

    await client.getGames([1, 25]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("retries while BGG queues the request or rate-limits us", async () => {
    const { client, sleep } = setup([
      status(202),
      status(429, { "Retry-After": "7" }),
      ok(thingXml),
    ]);

    const games = await client.getGames([13]);

    expect(games[0]?.name).toBe("Catan");
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([2000, 7000]);
  });

  it("gives up after the last attempt", async () => {
    const { client, fetch } = setup([status(503), status(503), status(503), status(503)]);

    await expect(client.search("catan")).rejects.toBeInstanceOf(BggUnavailableError);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("doesn't retry an invalid token", async () => {
    const { client, fetch } = setup([status(401)]);

    await expect(client.search("catan")).rejects.toBeInstanceOf(BggUnavailableError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("reports network failures as BGG being unavailable", async () => {
    const { client } = setup([
      () => {
        throw new TypeError("fetch failed");
      },
    ]);

    await expect(client.search("catan")).rejects.toBeInstanceOf(BggUnavailableError);
  });
});
