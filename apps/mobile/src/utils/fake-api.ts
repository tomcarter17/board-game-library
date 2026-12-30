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
  // The user's username, or null if they haven't chosen one
  username: "ada" as string | null,
  // Other people's usernames
  takenUsernames: ["sam"],
  games: [azul],
  // Resolves when the API should answer requests for games
  gamesReady: Promise.resolve(),
};

export function resetFakeApi() {
  Object.assign(fakeApi, {
    isSignedIn: false,
    isOffline: false,
    username: "ada",
    takenUsernames: ["sam"],
    games: [azul],
    gamesReady: Promise.resolve(),
  });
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

const profile = () => ({ username: fakeApi.username, createdAt: now });

async function respond(method: string, url: string, body: () => Promise<unknown>) {
  if (fakeApi.isOffline) throw new TypeError("Network request failed");

  const { pathname, searchParams } = new URL(url);
  const gameId = /^\/api\/games\/([^/]+)$/.exec(pathname)?.[1];
  if (gameId) {
    if (!fakeApi.isSignedIn) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const game = fakeApi.games.find(({ id }) => id === gameId);
    return game ? Response.json(game) : Response.json({ error: "Not Found" }, { status: 404 });
  }

  switch (pathname.replace("/api", "")) {
    case "/auth/get-session":
      return Response.json(fakeApi.isSignedIn ? session() : null);
    case "/auth/sign-up/email":
      fakeApi.username = null;
      return signIn();
    case "/auth/sign-in/email":
      return ((await body()) as { password?: string }).password === PASSWORD
        ? signIn()
        : Response.json({ message: "Invalid email or password" }, { status: 401 });
    case "/auth/sign-out":
      fakeApi.isSignedIn = false;
      return Response.json({ success: true });
    case "/profile": {
      if (!fakeApi.isSignedIn) return Response.json({ error: "Unauthorized" }, { status: 401 });
      if (method === "POST") {
        const { username } = (await body()) as { username: string };
        if (fakeApi.takenUsernames.includes(username)) {
          return Response.json({ error: "Username taken" }, { status: 409 });
        }
        fakeApi.username = username;
        return Response.json(profile(), { status: 201 });
      }
      return fakeApi.username
        ? Response.json(profile())
        : Response.json({ error: "Not Found" }, { status: 404 });
    }
    case "/profile/username-availability":
      return Response.json({
        available: !fakeApi.takenUsernames.includes(searchParams.get("username") ?? ""),
      });
    case "/games":
      await fakeApi.gamesReady;
      return fakeApi.isSignedIn
        ? Response.json(fakeApi.games)
        : Response.json({ error: "Unauthorized" }, { status: 401 });
    default:
      return Response.json(null, { status: 404 });
  }
}

const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = new Request(input, init);
  return respond(request.method, request.url, () => request.json());
});

globalThis.fetch = fetchMock as typeof fetch;
