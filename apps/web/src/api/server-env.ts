import { createServerOnlyFn } from "@tanstack/react-start";
import * as z from "zod";

const serverEnvSchema = z.object({
  // Shared with the API, which only answers /api/auth requests that carry it (src/auth/server.ts)
  AUTH_PROXY_SECRET: z.string().min(32),
});

// Server-only so the proxy secret can never end up in the browser bundle
export const getServerEnv = createServerOnlyFn(() => {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
});
