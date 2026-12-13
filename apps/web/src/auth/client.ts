import { createAuthClient } from "better-auth/client";
import * as z from "zod";

import { createTokenCache } from "./token-cache";

const createClient = (baseURL: string) => createAuthClient({ baseURL });

let authClient: ReturnType<typeof createClient> | undefined;

// Browser-only auth client. It talks to this app's /api/auth proxy (src/routes/api/auth/$.ts)
// rather than to the API directly, so session cookies are first-party and visible to SSR.
// Created on first use because it needs `window.location`, which doesn't exist during SSR
export function getAuthClient() {
  authClient ??= createClient(new URL("/api/auth", window.location.origin).href);
  return authClient;
}

const tokenResponseSchema = z.object({ token: z.string().min(1) });

// Short-lived JWT for calling the API, or null when signed out. Read from the /token endpoint,
// which the client's types don't include
export const browserAuthToken = createTokenCache(async () => {
  const { data } = await getAuthClient().$fetch("/token", { method: "GET" });
  return tokenResponseSchema.safeParse(data).data?.token ?? null;
});
