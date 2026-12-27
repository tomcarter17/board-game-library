import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import type { DrizzleDb } from "../db/db";
import { PROXY_CLIENT_IP_HEADER } from "../proxy/headers";
import { deleteExpiredSessions } from "./expired-sessions";
import { accounts, rateLimits, sessions, users, verifications } from "./models";

export interface AuthOptions {
  baseUrl: string;
  // Native apps' origins, e.g. `boardgamelibrary://`, trusted alongside baseUrl
  appOrigins: readonly string[];
  secret: string;
}

// Email and password sign-in, with sessions in a cookie on the web app's domain. The web app passes
// the cookie on with every request, and the API's own routes check it (requireSession, middleware.ts).
// Native apps keep the cookie in secure storage and send it themselves (docs/adr/0005)
export function createAuth(db: DrizzleDb, options: AuthOptions) {
  return betterAuth({
    appName: "Board game library",
    // The web app's origin, which Better Auth always trusts. On requests that change state it
    // checks the client's Origin header, which the proxy passes on, against it and trustedOrigins
    baseURL: options.baseUrl,
    trustedOrigins: [...options.appOrigins],
    // The same path the web app's proxy serves, so URLs Better Auth builds work through it
    basePath: "/api/auth",
    secret: options.secret,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { users, sessions, accounts, verifications, rateLimits },
    }),
    user: { modelName: "users" },
    session: { modelName: "sessions" },
    account: { modelName: "accounts" },
    verification: { modelName: "verifications" },
    databaseHooks: {
      // Every sign-in and sign-up clears out everyone's expired sessions
      session: { create: { after: () => deleteExpiredSessions(db) } },
    },
    emailAndPassword: {
      enabled: true,
      // No email sending yet
      requireEmailVerification: false,
    },
    // On only in production (NODE_ENV), Better Auth's default. Sign-in and sign-up allow 3 requests
    // per 10 seconds per IP, which local end-to-end runs would hit
    rateLimit: { storage: "database", modelName: "rateLimits" },
    advanced: {
      // Better Auth skips its Origin check when it thinks it's running under test. Always check, so
      // tests exercise the same CSRF protection as production
      disableOriginCheck: false,
      // Set by the web app, which the API only accepts requests from (PROXY_SECRET)
      ipAddress: { ipAddressHeaders: [PROXY_CLIENT_IP_HEADER] },
      // UUIDs, like the IDs of users moved from Neon Auth. The columns are text, so the database
      // doesn't generate them
      database: { generateId: () => crypto.randomUUID() },
    },
    telemetry: { enabled: false },
  });
}

export type Auth = ReturnType<typeof createAuth>;
