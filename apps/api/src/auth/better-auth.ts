import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import type { DrizzleDb } from "../db/db";
import { accounts, rateLimits, sessions, users, verifications } from "./models";
import { AUTH_CLIENT_IP_HEADER } from "./proxy-headers";

export interface AuthOptions {
  baseUrl: string;
  secret: string;
  trustedOrigins: string[];
}

// Email and password sign-in, with sessions in a cookie on the web app's domain. The web app passes
// the cookie on with every request, and the API's own routes check it (requireSession, middleware.ts)
export function createAuth(db: DrizzleDb, options: AuthOptions) {
  return betterAuth({
    appName: "Board game library",
    baseURL: options.baseUrl,
    // The same path the web app's proxy serves, so URLs Better Auth builds work through it
    basePath: "/api/auth",
    secret: options.secret,
    // The Origin header comes from the browser, passed on by the proxy. Better Auth checks it on
    // requests that change state, against the same origins CORS allows
    trustedOrigins: options.trustedOrigins,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { users, sessions, accounts, verifications, rateLimits },
    }),
    user: { modelName: "users" },
    session: { modelName: "sessions" },
    account: { modelName: "accounts" },
    verification: { modelName: "verifications" },
    emailAndPassword: {
      enabled: true,
      // No email sending yet
      requireEmailVerification: false,
    },
    // On only in production (NODE_ENV), Better Auth's default. Sign-in and sign-up allow 3 requests
    // per 10 seconds per IP, which local end-to-end runs would hit
    rateLimit: { storage: "database", modelName: "rateLimits" },
    advanced: {
      // Set by the web app, which the API only accepts requests from (AUTH_PROXY_SECRET)
      ipAddress: { ipAddressHeaders: [AUTH_CLIENT_IP_HEADER] },
      // UUIDs, like the IDs of users moved from Neon Auth. The columns are text, so the database
      // doesn't generate them
      database: { generateId: () => crypto.randomUUID() },
    },
    telemetry: { enabled: false },
  });
}

export type Auth = ReturnType<typeof createAuth>;
