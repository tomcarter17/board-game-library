import { createServerOnlyFn } from "@tanstack/react-start";
import * as z from "zod";

const serverEnvSchema = z.object({
  // Base URL of the API, including its /api prefix
  API_URL: z.url(),
  // Lets server-side requests through Vercel Authentication on the API project; unset locally
  API_PROTECTION_BYPASS_SECRET: z.string().min(1).optional(),
});

// Server-only so the bypass secret can never end up in the browser bundle
export const getServerEnv = createServerOnlyFn(() => {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
});

export const getApiRequestHeaders = createServerOnlyFn((): Record<string, string> => {
  const { API_PROTECTION_BYPASS_SECRET } = getServerEnv();

  return API_PROTECTION_BYPASS_SECRET
    ? { "x-vercel-protection-bypass": API_PROTECTION_BYPASS_SECRET }
    : {};
});
