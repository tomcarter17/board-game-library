import { describe, expect, it, vi } from "vitest";

import { GameUpcClient, GameUpcUnavailableError } from "./client";
import { suggestionsResponse, unknownResponse, verifiedResponse } from "./fixtures";

function setup(responses: (() => Response)[]) {
  const queue = [...responses];
  const fetch = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => {
    const next = queue.shift();
    if (!next) throw new Error("Unexpected request");
    return next();
  });
  const sleep = vi.fn(async (_ms: number) => {});
  let now = 0;
  const client = new GameUpcClient({
    baseUrl: "https://api.gameupc.com/test",
    apiKey: "secret",
    fetch: fetch as unknown as typeof globalThis.fetch,
    sleep,
    now: () => now,
    cacheTtlMs: 1000,
  });

  return { client, fetch, sleep, advance: (ms: number) => (now += ms) };
}

const json = (body: unknown) => () => Response.json(body);
const status = (code: number) => () => new Response("{}", { status: code });

describe("GameUpcClient", () => {
  it("sends the API key and reads a confirmed match", async () => {
    const { client, fetch } = setup([json(verifiedResponse)]);

    expect(await client.lookUp("029877030712")).toEqual({ confirmed: true, bggIds: [13] });
    expect(fetch.mock.calls[0]?.[0]).toBe("https://api.gameupc.com/test/upc/029877030712");
    expect(fetch.mock.calls[0]?.[1]?.headers).toEqual({ "x-api-key": "secret" });
  });

  it("reads suggestions, most likely first", async () => {
    const reversed = {
      ...suggestionsResponse,
      bgg_info: suggestionsResponse.bgg_info.slice().reverse(),
    };
    const { client } = setup([json(reversed)]);

    expect(await client.lookUp("0029877030712")).toEqual({
      confirmed: false,
      bggIds: [13, 27710, 278],
    });
  });

  it("reads an unknown barcode as no matches", async () => {
    const { client } = setup([json(unknownResponse)]);

    expect(await client.lookUp("3558380025169")).toEqual({ confirmed: false, bggIds: [] });
  });

  it("caches lookups until they expire", async () => {
    const { client, fetch, advance } = setup([json(verifiedResponse), json(verifiedResponse)]);

    await client.lookUp("029877030712");
    await client.lookUp("029877030712");
    expect(fetch).toHaveBeenCalledTimes(1);

    advance(1000);
    await client.lookUp("029877030712");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("retries while GameUPC is overloaded, then gives up", async () => {
    const { client, sleep } = setup([status(429), status(503), status(429)]);

    await expect(client.lookUp("029877030712")).rejects.toBeInstanceOf(GameUpcUnavailableError);
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([1000, 2000]);
  });

  it("doesn't retry a rejected key", async () => {
    const { client, fetch } = setup([status(403)]);

    await expect(client.lookUp("029877030712")).rejects.toBeInstanceOf(GameUpcUnavailableError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("reports unexpected responses and network failures as GameUPC being unavailable", async () => {
    const { client } = setup([
      json({ message: "Internal error" }),
      () => {
        throw new TypeError("fetch failed");
      },
    ]);

    await expect(client.lookUp("029877030712")).rejects.toBeInstanceOf(GameUpcUnavailableError);
    await expect(client.lookUp("029877030712")).rejects.toBeInstanceOf(GameUpcUnavailableError);
  });
});
