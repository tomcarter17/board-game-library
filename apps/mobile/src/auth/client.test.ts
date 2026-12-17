import { afterEach, describe, expect, it, vi } from "vitest";

import { APP_ORIGIN, authClient, getApiHeaders } from "./client";

// Better Auth's client picks up fetch when it's created, so replace it before ./client is imported
const fetchMock = vi.hoisted(() => {
  const mock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();
  globalThis.fetch = mock;
  return mock;
});

// The device's secure storage, where Better Auth keeps the session cookie. The test environment's
// native stub stores nothing, so keep values in memory instead
vi.mock("expo-secure-store", () => {
  const values = new Map<string, string>();

  return {
    getItemAsync: async (key: string) => values.get(key) ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      values.set(key, value);
    },
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    deleteItemAsync: async (key: string) => {
      values.delete(key);
    },
  };
});

const SESSION_COOKIE = "better-auth.session_token=signed-token";

const user = {
  id: "user-1",
  name: "Ada",
  email: "ada@example.com",
  emailVerified: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// What the API sends back through the web app's proxy: the session as a cookie on sign-in, and an
// expired cookie on sign-out
function respond(url: string) {
  if (url.endsWith("/sign-in/email")) {
    return Response.json(
      { redirect: false, token: "signed-token", user },
      { headers: { "set-cookie": `${SESSION_COOKIE}; Path=/; HttpOnly; SameSite=Lax` } },
    );
  }
  if (url.endsWith("/sign-out")) {
    return Response.json(
      { success: true },
      { headers: { "set-cookie": "better-auth.session_token=; Path=/; Max-Age=0" } },
    );
  }
  return Response.json(null);
}

fetchMock.mockImplementation(async (input) =>
  respond(input instanceof Request ? input.url : String(input)),
);

// The headers a call to fetch was made with, whichever way they were passed
function headersOf(call: Parameters<typeof fetchMock>) {
  const [input, init] = call;
  return new Headers(input instanceof Request ? input.headers : init?.headers);
}

const callTo = (path: string) =>
  fetchMock.mock.calls.find(([input]) =>
    (input instanceof Request ? input.url : String(input)).endsWith(path),
  );

describe("authClient", () => {
  afterEach(async () => {
    await authClient.signOut();
    fetchMock.mockClear();
  });

  it("calls Better Auth through the API URL with the app's origin", async () => {
    await authClient.signIn.email({ email: user.email, password: "password" });

    const call = callTo("/sign-in/email");
    expect(call).toBeDefined();
    const [input] = call!;
    expect(String(input instanceof Request ? input.url : input)).toBe(
      `${process.env.EXPO_PUBLIC_API_URL}/auth/sign-in/email`,
    );
    expect(headersOf(call!).get("origin")).toBe(APP_ORIGIN);
  });

  it("keeps the session cookie from signing in and sends it on later requests", async () => {
    await authClient.signIn.email({ email: user.email, password: "password" });
    await authClient.getSession();

    expect(headersOf(callTo("/get-session")!).get("cookie")).toBe(SESSION_COOKIE);
    expect(await getApiHeaders()).toEqual({ origin: APP_ORIGIN, cookie: SESSION_COOKIE });
  });

  it("forgets the session cookie on signing out", async () => {
    await authClient.signIn.email({ email: user.email, password: "password" });
    await authClient.signOut();

    expect(headersOf(callTo("/sign-out")!).get("cookie")).toBe(SESSION_COOKIE);
    expect(await getApiHeaders()).toEqual({ origin: APP_ORIGIN });
  });
});
