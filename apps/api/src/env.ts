import * as z from "zod";

import { dbEnvSchema, parseEnv } from "./db/env";

const envSchema = dbEnvSchema.extend({
  // Comma-separated origins of the web app's pages. Requests that change state must come from one
  // (allowed-origins.ts, and Better Auth's own check). `*` matches within one hostname label, e.g.
  // https://my-app-*-my-team.vercel.app
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.string().regex(/^https?:\/\/[a-z0-9*.:-]+$/, "Expected an origin")).min(1)),
  // The web app's origin. Browsers reach /api/auth through the web app's proxy, so this is where
  // auth lives as far as they're concerned
  AUTH_BASE_URL: z.url().transform((url) => new URL(url).origin),
  // Signs session cookies. Changing it signs everyone out
  AUTH_SECRET: z.string().min(32),
  // Shared with the web app. Only requests carrying it are answered, so the client IP the web app
  // passes on (used for rate limiting) can be trusted
  AUTH_PROXY_SECRET: z.string().min(32),
});

export const env = parseEnv(envSchema);
