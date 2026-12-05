import { createClient } from "@board-game-library/api/client";
import { createIsomorphicFn } from "@tanstack/react-start";

import { browserAuthToken } from "@/auth/client";
import { getServerAuthToken } from "@/auth/server";

// Inlined at build time, so it's public. Includes the API's /api prefix
function getApiUrl(): string {
  const url: unknown = import.meta.env.VITE_API_URL;
  if (typeof url !== "string" || !url) throw new Error("VITE_API_URL is not set");
  return url;
}

const bearer = (token: string | null): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

// The API checks a Neon Auth JWT on every request. During SSR the token is fetched for the
// visitor's session on each call; in the browser it's cached until shortly before it expires
export const getApiClient = createIsomorphicFn()
  .server(() =>
    createClient(getApiUrl(), {
      headers: async () => bearer(await getServerAuthToken()),
    }),
  )
  .client(() =>
    createClient(getApiUrl(), {
      headers: async () => bearer(await browserAuthToken.get()),
    }),
  );
