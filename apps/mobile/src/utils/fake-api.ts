import type { Game } from "@board-game-library/data";
import { vi } from "vitest";

// Stands in for the API in every test (src/test-setup.mocks.tsx). A test can change fakeApi to decide
// how it answers

const now = "2026-12-01T00:00:00.000Z";

const azul: Game = {
  id: "1",
  catalogId: null,
  name: "Azul",
  playCount: 3,
  minimumPlayers: 2,
  maximumPlayers: 4,
  createdAt: now,
  updatedAt: now,
};

export const ada = {
  id: "user-1",
  name: "Ada",
  email: "ada@example.com",
  emailVerified: false,
  createdAt: now,
  updatedAt: now,
};

export const PASSWORD = "correct-horse";

const SESSION_COOKIE = "better-auth.session_token";

export const fakeApi = {
  // Whether the API considers the session valid
  isSignedIn: false,
  isOffline: false,
  games: [azul],
};

export function resetFakeApi() {
  Object.assign(fakeApi, { isSignedIn: false, isOffline: false, games: [azul] });
}

const session = () => ({
  user: ada,
  session: {
    id: "session-1",
    userId: ada.id,
    token: "token",
    // Better Auth's client ignores a saved session that has expired
    expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
    createdAt: now,
    updatedAt: now,
  },
});

function signIn() {
  fakeApi.isSignedIn = true;
  return Response.json(
    { redirect: false, token: "token", user: ada },
    { headers: { "set-cookie": `${SESSION_COOKIE}=token; Path=/; HttpOnly` } },
  );
}

async function respond(url: string, body: () => Promise<unknown>) {
  if (fakeApi.isOffline) throw new TypeError("Network request failed");

  const { pathname } = new URL(url);
  switch (pathname.replace("/api", "")) {
    case "/auth/get-session":
      return Response.json(fakeApi.isSignedIn ? session() : null);
    case "/auth/sign-up/email":
      return signIn();
    case "/auth/sign-in/email":
      return ((await body()) as { password?: string }).password === PASSWORD
        ? signIn()
        : Response.json({ message: "Invalid email or password" }, { status: 401 });
    case "/auth/sign-out":
      fakeApi.isSignedIn = false;
      return Response.json({ success: true });
    case "/games":
      return fakeApi.isSignedIn
        ? Response.json(fakeApi.games)
        : Response.json({ error: "Unauthorized" }, { status: 401 });
    default:
      return Response.json(null, { status: 404 });
  }
}

const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = new Request(input, init);
  return respond(request.url, () => request.json());
});

globalThis.fetch = fetchMock as typeof fetch;
