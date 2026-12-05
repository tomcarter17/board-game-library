// Refetch this long before a token expires, so it can't lapse on its way to the API
const EXPIRY_MARGIN_MS = 60_000;

// Reads `exp` (in ms) from a JWT without verifying it; only the API needs to trust the token
export function getTokenExpiry(token: string): number | undefined {
  try {
    const payload = token.split(".")[1];
    if (!payload) return undefined;

    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const { exp } = JSON.parse(json) as { exp?: unknown };
    return typeof exp === "number" ? exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}

// Reuses a token until shortly before it expires, and shares one fetch between concurrent callers.
// Browser-only: on the server, a module-level cache would hand one user's token to another
export function createTokenCache(fetchToken: () => Promise<string | null>, now = Date.now) {
  let cached: { token: string; expiresAt: number } | undefined;
  let inFlight: Promise<string | null> | undefined;

  const refresh = async () => {
    try {
      const token = await fetchToken();
      const expiresAt = token ? getTokenExpiry(token) : undefined;
      cached = token && expiresAt ? { token, expiresAt } : undefined;
      return token;
    } finally {
      inFlight = undefined;
    }
  };

  return {
    get(): Promise<string | null> {
      if (cached && cached.expiresAt - EXPIRY_MARGIN_MS > now()) {
        return Promise.resolve(cached.token);
      }

      inFlight ??= refresh();
      return inFlight;
    },
    clear() {
      cached = undefined;
    },
  };
}
