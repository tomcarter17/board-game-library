import {
  AUTH_CLIENT_IP_HEADER,
  AUTH_PROXY_SECRET_HEADER,
} from "@board-game-library/api/auth-proxy-headers";
import { createServerOnlyFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest, getRequestIP } from "@tanstack/react-start/server";
import * as z from "zod";

import { getApiUrl } from "@/api/api-url";
import { getServerEnv } from "@/api/server-env";

// Auth lives in the API, at /api/auth. The browser never calls it directly: it calls this app's
// /api/auth, which forwards here, so session cookies stay first-party and SSR can read them

// Passed on from the browser. Cookie carries the session; Origin is checked by the API on requests
// that change state
const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "user-agent",
];
// fetch has already decoded the body, so these no longer describe what we send on
const DROPPED_RESPONSE_HEADERS = [
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "transfer-encoding",
];

const authBaseUrl = () => `${getApiUrl()}/auth/`;

function toApiHeaders(source: Headers): Headers {
  const headers = new Headers();

  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = source.get(name);
    if (value) headers.set(name, value);
  }

  headers.set(AUTH_PROXY_SECRET_HEADER, getServerEnv().AUTH_PROXY_SECRET);
  // On Vercel, X-Forwarded-For is set by Vercel's own proxy, so the browser can't fake it
  const ip = getRequestIP({ xForwardedFor: true });
  if (ip) headers.set(AUTH_CLIENT_IP_HEADER, ip);

  return headers;
}

// Forwards a browser request for /api/auth/<path> to the API's auth routes
export const proxyAuthRequest = createServerOnlyFn(async (request: Request, path: string) => {
  const base = authBaseUrl();
  const target = new URL(path + new URL(request.url).search, base);

  // A path with `..` in it could otherwise reach the API's other routes with the proxy secret
  if (!target.href.startsWith(base)) {
    return Response.json({ error: "Not Found" }, { status: 404 });
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const response = await fetch(target, {
    method: request.method,
    headers: toApiHeaders(request.headers),
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });

  const headers = new Headers(response.headers);
  for (const name of DROPPED_RESPONSE_HEADERS) headers.delete(name);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});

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
  const response = await fetchAuth("get-session");
  if (!response.ok) return null;

  const user = sessionResponseSchema.safeParse(await response.json()).data?.user;
  if (!user) return null;

  const { id, name, email, image } = user;
  return { id, name, email, image: image ?? null };
});

const tokenResponseSchema = z.object({ token: z.string().min(1) });

// Short-lived JWT for calling the API on behalf of the current request's user, or null.
// Deliberately not cached: this module is shared by every request the server handles
export const getServerAuthToken = createServerOnlyFn(async (): Promise<string | null> => {
  const response = await fetchAuth("token");
  if (!response.ok) return null;

  return tokenResponseSchema.safeParse(await response.json()).data?.token ?? null;
});
