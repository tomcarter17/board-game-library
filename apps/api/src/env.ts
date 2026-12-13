import * as z from "zod";

import { dbEnvSchema, parseEnv } from "./db/env";

const envSchema = dbEnvSchema.extend({
  // The web app's origin. Browsers reach the API, auth included, through the web app's proxy, so
  // this is where auth lives as far as they're concerned. Requests that change state must come
  // from it (allowed-origins.ts, and Better Auth's own check)
  WEB_ORIGIN: z.url().transform((url) => new URL(url).origin),
  // Signs session cookies. Changing it signs everyone out
  AUTH_SECRET: z.string().min(32),
  // Shared with the web app. Only requests carrying it are answered, so the client IP the web app
  // passes on (used for rate limiting) can be trusted
  PROXY_SECRET: z.string().min(32),
});

export const env = parseEnv(envSchema);
