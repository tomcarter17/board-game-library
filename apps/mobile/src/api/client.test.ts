import { getGameList, setApiClient } from "@board-game-library/data";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// The same signature as src/auth/client.test.ts: `typeof fetch` has more overloads in CI, which a
// mock of it can't be assigned back to
const { fetchMock } = vi.hoisted(() => {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
  globalThis.fetch = fetchMock;
  return { fetchMock };
});

vi.mock("@/auth/client", () => ({
  getApiHeaders: async () => ({ origin: "boardgamelibrary://", cookie: "session=abc" }),
}));

const { apiClient } = await import("./client");

beforeEach(() => {
  setApiClient(() => apiClient);
  fetchMock.mockResolvedValue(Response.json([]));
});

afterEach(() => {
  fetchMock.mockReset();
});

it("calls the API through the web app's proxy with the session and the app's origin", async () => {
  await expect(getGameList()).resolves.toEqual([]);

  const [url, init] = fetchMock.mock.calls[0]!;
  expect(url).toBe(`${process.env.EXPO_PUBLIC_API_URL}/games`);
  expect(init?.credentials).toBe("omit");
  const headers = new Headers(init?.headers);
  expect(headers.get("origin")).toBe("boardgamelibrary://");
  expect(headers.get("cookie")).toBe("session=abc");
});
