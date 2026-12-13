import { createAuthClient } from "better-auth/client";

const createClient = (baseURL: string) => createAuthClient({ baseURL });

let authClient: ReturnType<typeof createClient> | undefined;

// Browser-only auth client. It talks to this app's /api proxy (src/routes/api/$.ts) rather than to
// the API directly, so session cookies are first-party and visible to SSR.
// Created on first use because it needs `window.location`, which doesn't exist during SSR
export function getAuthClient() {
  authClient ??= createClient(new URL("/api/auth", window.location.origin).href);
  return authClient;
}
