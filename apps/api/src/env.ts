import * as z from "zod";

import { dbEnvSchema, parseEnv } from "./db/env";

const envSchema = dbEnvSchema.extend({
  // Comma-separated origins the browser may call the API from (CORS). `*` matches within one
  // hostname label, e.g. https://my-app-*-my-team.vercel.app (see allowed-origins.ts)
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.string().regex(/^https?:\/\/[a-z0-9*.:-]+$/, "Expected an origin")).min(1)),
  // Signing keys of the Neon Auth branch, used to verify the Bearer tokens on every request
  NEON_AUTH_JWKS_URL: z.url(),
});

export const env = parseEnv(envSchema);
