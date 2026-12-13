// Fails the build if this module is ever imported into the browser bundle
import "@tanstack/react-start/server-only";
import { createServerOnlyFn } from "@tanstack/react-start";
import * as z from "zod";

const serverEnvSchema = z.object({
  // The API's base URL, including its /api prefix. The browser never calls it: it calls this app's
  // /api, which forwards there (src/api/server.ts)
  API_URL: z.url(),
  // Shared with the API, which only answers requests that carry it (src/api/server.ts)
  PROXY_SECRET: z.string().min(32),
});

// Server-only so neither the API's URL nor the proxy secret can end up in the browser bundle
export const getServerEnv = createServerOnlyFn(() => {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
});
