import { createMiddleware } from "hono/factory";
import { createRemoteJWKSet, type JWTVerifyGetKey, jwtVerify } from "jose";

export interface AuthVariables {
  // Neon Auth user ID (the token's `sub`), the same as neon_auth.user.id
  userId: string;
}

const unauthorized = { error: "Unauthorized" } as const;

// Rejects requests without a valid Neon Auth JWT in `Authorization: Bearer <token>`. Tokens are
// checked against the signing keys of this project's Neon Auth branch, and must not be expired.
// `iss`/`aud` aren't checked: Neon doesn't document their values, and only this branch's keys
// can produce a valid signature anyway
export function requireAuth(getKey: JWTVerifyGetKey) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const token = c.req.header("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];

    if (!token) {
      return c.json(unauthorized, 401);
    }

    try {
      const { payload } = await jwtVerify(token, getKey);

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

// Fetches the JWKS once, caches it, and refetches when a token is signed with an unknown key
export const createJwks = (jwksUrl: string) => createRemoteJWKSet(new URL(jwksUrl));
