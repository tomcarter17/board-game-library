// Fails the build if this module is ever imported into the browser bundle
import "@tanstack/react-start/server-only";
import { createServerOnlyFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest } from "@tanstack/react-start/server";
import * as z from "zod";

import { toApiHeaders } from "@/api/server";
import { getServerEnv } from "@/api/server-env";

// Auth lives in the API, at /api/auth. The browser reaches it through this app's /api proxy
// (src/api/server.ts), so session cookies are first-party and SSR can read them

const authBaseUrl = () => `${getServerEnv().API_URL}/auth/`;

// Calls an auth endpoint with the current request's session cookie
async function fetchAuth(path: string): Promise<Response> {
  const response = await fetch(new URL(path, authBaseUrl()), {
    headers: toApiHeaders(getRequest().headers),
  });

  // Better Auth renews the session cookie as it's used; pass that on to the browser
  const cookies = response.headers.getSetCookie();
  if (cookies.length > 0) appendResponseHeader("set-cookie", cookies);

  return response;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

// `null` when signed out
const sessionResponseSchema = z
  .object({
    user: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      image: z.string().nullish(),
    }),
  })
  .nullable();

// The signed-in user for the current request, or null
export const getSessionUser = createServerOnlyFn(async (): Promise<SessionUser | null> => {
  // Saves a call for visitors who can't be signed in, such as bots trying URLs that don't exist
  if (!getRequest().headers.has("cookie")) return null;

  const response = await fetchAuth("get-session");
  if (!response.ok) return null;

  const user = sessionResponseSchema.safeParse(await response.json()).data?.user;
  if (!user) return null;

  const { id, name, email, image } = user;
  return { id, name, email, image: image ?? null };
});
