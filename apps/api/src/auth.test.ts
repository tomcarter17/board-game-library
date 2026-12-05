import { beforeAll, describe, expect, it } from "bun:test";

import { Hono } from "hono";
import { createLocalJWKSet, exportJWK, generateKeyPair, type JWTVerifyGetKey, SignJWT } from "jose";

import { requireAuth } from "./auth";

type PrivateKey = Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];

let signingKey: PrivateKey;
let otherKey: PrivateKey;
let app: Hono;

const sign = (key: PrivateKey, claims: { sub?: string; exp?: string | number } = {}) => {
  const jwt = new SignJWT({}).setProtectedHeader({ alg: "EdDSA", kid: "test" }).setIssuedAt();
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

  const jwk = { ...(await exportJWK(keys.publicKey)), kid: "test", alg: "EdDSA" };
  const jwks: JWTVerifyGetKey = createLocalJWKSet({ keys: [jwk] });

  app = new Hono();
  app.get("/me", requireAuth(jwks), (c) => c.json({ userId: c.var.userId }));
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
});
