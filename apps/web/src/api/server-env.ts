import { createServerOnlyFn } from "@tanstack/react-start";
import * as z from "zod";

const serverEnvSchema = z.object({
  // Neon Auth service that /api/auth/* proxies to
  NEON_AUTH_BASE_URL: z.url(),
  // Signs the session cache cookie the auth proxy sets; the toolkit needs at least 32 characters
  NEON_AUTH_COOKIE_SECRET: z.string().min(32),
});

// Server-only so the cookie secret can never end up in the browser bundle
export const getServerEnv = createServerOnlyFn(() => {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
});
