import { createMiddleware } from "hono/factory";
import {
  createLocalJWKSet,
  errors,
  type JSONWebKeySet,
  type JWTVerifyGetKey,
  jwtVerify,
} from "jose";

// Don't reload the keys more often than this, so tokens naming made-up key IDs can't make every
// request hit the database
const RELOAD_COOLDOWN_MS = 30_000;

// The public keys tokens are checked against. Loaded on first use and cached, then reloaded when a
// token names a key the cache doesn't have, i.e. one created since (a new or rotated key)
export function createSigningKeys(
  loadKeys: () => Promise<JSONWebKeySet>,
  now = Date.now,
): JWTVerifyGetKey {
  let keys: Promise<JWTVerifyGetKey> | undefined;
  let loadedAt = 0;

  const load = () => {
    loadedAt = now();
    keys = loadKeys().then(createLocalJWKSet);
    // A failed load (e.g. the database is unreachable) is retried on the next request
    keys.catch(() => (keys = undefined));
    return keys;
  };

  return async (header, token) => {
    const getKey = await (keys ?? load());

    try {
      return await getKey(header, token);
    } catch (error) {
      if (!(error instanceof errors.JWKSNoMatchingKey) || now() - loadedAt < RELOAD_COOLDOWN_MS) {
        throw error;
      }
      return (await load())(header, token);
    }
  };
}

export interface AuthVariables {
  // The signed-in user's ID (the token's `sub`), the same as users.id
  userId: string;
}

export interface TokenClaims {
  // Both are the web app's origin (AUTH_BASE_URL), which is what Better Auth's jwt plugin sets
  issuer: string;
  audience: string;
}

const unauthorized = { error: "Unauthorized" } as const;

// Rejects requests without a valid JWT in `Authorization: Bearer <token>`. Tokens come from the
// /api/auth/token endpoint (src/auth/better-auth.ts), and must be signed with one of its keys,
// unexpired, and issued for this app
export function requireAuth(getKey: JWTVerifyGetKey, claims: TokenClaims) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const token = c.req.header("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];

    if (!token) {
      return c.json(unauthorized, 401);
    }

    try {
      const { payload } = await jwtVerify(token, getKey, claims);

      if (!payload.sub) {
        return c.json(unauthorized, 401);
      }

      c.set("userId", payload.sub);
    } catch {
      return c.json(unauthorized, 401);
    }

    await next();
  });
}
