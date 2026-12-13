import * as z from "zod";

import { dbEnvSchema, parseEnv } from "./db/env.js";

const envSchema = dbEnvSchema.extend({
  // Comma-separated origins the browser may call the API from (CORS). `*` matches within one
  // hostname label, e.g. https://my-app-*-my-team.vercel.app (see allowed-origins.ts)
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.string().regex(/^https?:\/\/[a-z0-9*.:-]+$/, "Expected an origin")).min(1)),
  // The web app's origin. Browsers reach /api/auth through the web app's proxy, so this is where
  // auth lives as far as they're concerned. Also the issuer and audience of the API's tokens
  AUTH_BASE_URL: z.url().transform((url) => new URL(url).origin),
  // Encrypts the token signing keys and signs cookies. Changing it signs everyone out, and makes
  // the stored signing keys unusable: delete the jwks rows so new ones are created
  AUTH_SECRET: z.string().min(32),
  // Shared with the web app. Only requests carrying it reach /api/auth, so its forwarded client IP
  // (used for rate limiting) can be trusted
  AUTH_PROXY_SECRET: z.string().min(32),
});

export const env = parseEnv(envSchema);
