import { Hono } from "hono";
import {
  createLocalJWKSet,
  errors,
  exportJWK,
  generateKeyPair,
  type JWK,
  type JWTVerifyGetKey,
  SignJWT,
} from "jose";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createSigningKeys, requireAuth } from "./middleware.js";

type PrivateKey = Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];

let signingKey: PrivateKey;
let otherKey: PrivateKey;
let publicJwk: JWK;
let app: Hono;

const ORIGIN = "https://games.example.com";
const CLAIMS = { issuer: ORIGIN, audience: ORIGIN };

interface Claims {
  sub?: string;
  exp?: string | number;
  iss?: string;
  aud?: string;
  kid?: string;
}

const sign = (key: PrivateKey, claims: Claims = {}) => {
  const jwt = new SignJWT({})
    .setProtectedHeader({ alg: "EdDSA", kid: claims.kid ?? "test" })
    .setIssuedAt()
    .setIssuer(claims.iss ?? ORIGIN)
    .setAudience(claims.aud ?? ORIGIN);
  if (claims.sub !== undefined) jwt.setSubject(claims.sub);
  jwt.setExpirationTime(claims.exp ?? "15m");
  return jwt.sign(key);
};

const request = (authorization?: string) =>
  app.request("/me", { headers: authorization ? { Authorization: authorization } : {} });

beforeAll(async () => {
  const keys = await generateKeyPair("EdDSA", { crv: "Ed25519" });
  signingKey = keys.privateKey;
  otherKey = (await generateKeyPair("EdDSA", { crv: "Ed25519" })).privateKey;

  publicJwk = { ...(await exportJWK(keys.publicKey)), kid: "test", alg: "EdDSA" };
  const jwks: JWTVerifyGetKey = createLocalJWKSet({ keys: [publicJwk] });

  app = new Hono();
  app.get("/me", requireAuth(jwks, CLAIMS), (c) => c.json({ userId: c.var.userId }));
});

describe("requireAuth", () => {
  it("accepts a valid token and exposes the user ID", async () => {
    const response = await request(`Bearer ${await sign(signingKey, { sub: "user-1" })}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ userId: "user-1" });
  });

  it("rejects a request without a token", async () => {
    expect((await request()).status).toBe(401);
  });

  it("rejects a non-bearer Authorization header", async () => {
    expect((await request("Basic dXNlcjpwYXNz")).status).toBe(401);
  });

  it("rejects a malformed token", async () => {
    expect((await request("Bearer not-a-jwt")).status).toBe(401);
  });

  it("rejects a token signed with another key", async () => {
    expect((await request(`Bearer ${await sign(otherKey, { sub: "user-1" })}`)).status).toBe(401);
  });

  it("rejects an expired token", async () => {
    const expired = await sign(signingKey, {
      sub: "user-1",
      exp: Math.floor(Date.now() / 1000) - 60,
    });

    expect((await request(`Bearer ${expired}`)).status).toBe(401);
  });

  it("rejects a token without a subject", async () => {
    expect((await request(`Bearer ${await sign(signingKey)}`)).status).toBe(401);
  });

  it("rejects a token from another issuer", async () => {
    const token = await sign(signingKey, { sub: "user-1", iss: "https://elsewhere.example.com" });

    expect((await request(`Bearer ${token}`)).status).toBe(401);
  });

  it("rejects a token for another audience", async () => {
    const token = await sign(signingKey, { sub: "user-1", aud: "https://elsewhere.example.com" });

    expect((await request(`Bearer ${token}`)).status).toBe(401);
  });
});

describe("createSigningKeys", () => {
  const verify = async (getKey: JWTVerifyGetKey, kid = "test") => {
    const token = await sign(signingKey, { sub: "user-1", kid });
    const [header] = token.split(".");
    const protectedHeader = JSON.parse(atob(header!.replace(/-/g, "+").replace(/_/g, "/")));
    return getKey(protectedHeader, { payload: "", signature: "" });
  };

  it("loads the keys once and reuses them", async () => {
    const loadKeys = vi.fn(async () => ({ keys: [publicJwk] }));
    const getKey = createSigningKeys(loadKeys);

    await verify(getKey);
    await verify(getKey);

    expect(loadKeys).toHaveBeenCalledTimes(1);
  });

  it("reloads the keys when a token names a key it doesn't have", async () => {
    let time = 0;
    const loadKeys = vi
      .fn()
      .mockResolvedValueOnce({ keys: [] })
      .mockResolvedValue({ keys: [publicJwk] });
    const getKey = createSigningKeys(loadKeys, () => time);
    // Loaded before the key existed
    await expect(verify(getKey)).rejects.toBeInstanceOf(errors.JWKSNoMatchingKey);

    time = 60_000;
    await expect(verify(getKey)).resolves.toBeDefined();
    expect(loadKeys).toHaveBeenCalledTimes(2);
  });

  it("doesn't reload again within the cooldown", async () => {
    let time = 0;
    const loadKeys = vi.fn(async () => ({ keys: [publicJwk] }));
    const getKey = createSigningKeys(loadKeys, () => time);
    await verify(getKey);

    time = 1_000;
    await expect(verify(getKey, "unknown")).rejects.toBeInstanceOf(errors.JWKSNoMatchingKey);
    expect(loadKeys).toHaveBeenCalledTimes(1);
  });

  it("retries after a failed load", async () => {
    const loadKeys = vi
      .fn()
      .mockRejectedValueOnce(new Error("database unreachable"))
      .mockResolvedValue({ keys: [publicJwk] });
    const getKey = createSigningKeys(loadKeys);

    await expect(verify(getKey)).rejects.toThrow("database unreachable");
    await expect(verify(getKey)).resolves.toBeDefined();
  });
});
