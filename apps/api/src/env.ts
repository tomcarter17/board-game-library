import * as z from "zod";

import { appOriginSchema } from "./allowed-origins";
import { dbEnvSchema, parseEnv } from "./db/env";

const envSchema = dbEnvSchema.extend({
  // The web app's origin. Every client reaches the API, auth included, through the web app's proxy,
  // so this is where auth lives as far as they're concerned. Requests that change state must come
  // from it or from APP_ORIGINS (allowed-origins.ts, and Better Auth's own check)
  WEB_ORIGIN: z.url().transform((url) => new URL(url).origin),
  // Comma-separated origins of native apps allowed to change state, e.g. `boardgamelibrary://` for
  // the mobile app (docs/adr/0005). Empty, the default, lets in only the web app
  APP_ORIGINS: z
    .string()
    .default("")
    .transform((value) =>
      value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(appOriginSchema)),
  // Signs session cookies. Changing it signs everyone out
  AUTH_SECRET: z.string().min(32),
  // Shared with the web app. Only requests carrying it are answered, so the client IP the web app
  // passes on (used for rate limiting) can be trusted
  PROXY_SECRET: z.string().min(32),
  // Token of the app registered at https://boardgamegeek.com/applications. Without it, BGG search
  // is unavailable and games are added by hand
  BGG_API_TOKEN: z.string().min(1).optional(),
  // Key for GameUPC, which maps barcodes to BGG games. Without it, barcode lookup is unavailable
  GAMEUPC_API_KEY: z.string().min(1).optional(),
  // GameUPC's production server. For development, use https://api.gameupc.com/test with the key
  // test_test_test_test_test (its data is wiped from time to time)
  GAMEUPC_API_URL: z.url().default("https://api.gameupc.com/v1"),
});

export const env = parseEnv(envSchema);
