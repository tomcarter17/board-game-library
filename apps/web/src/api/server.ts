// Fails the build if this module is ever imported into the browser bundle
import "@tanstack/react-start/server-only";
import { PROXY_CLIENT_IP_HEADER, PROXY_SECRET_HEADER } from "@board-game-library/api/proxy-headers";
import { createServerOnlyFn } from "@tanstack/react-start";
import { getRequest, getRequestIP } from "@tanstack/react-start/server";

import { getServerEnv } from "./server-env";

// The browser never calls the API directly. It calls this app's /api, which forwards here
// (src/routes/api/$.ts), so the session cookie stays on this app's domain and reaches the API with
// every request. The mobile app calls the same /api, sending the cookie and its own origin as
// headers (docs/adr/0005). During SSR, this app calls the API itself, passing on the visitor's
// cookie

// Passed on from the client. Cookie carries the session; Origin is checked by the API on requests
// that change state. The mobile app sets both itself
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

// The headers to send the API for a browser's request: the ones passed on from it, the proxy
// secret, without which the API won't answer, and the browser's IP address, for rate limiting
export const toApiHeaders = createServerOnlyFn((source: Headers): Headers => {
  const headers = new Headers();

  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = source.get(name);
    if (value) headers.set(name, value);
  }

  headers.set(PROXY_SECRET_HEADER, getServerEnv().PROXY_SECRET);
  // On Vercel, X-Forwarded-For is set by Vercel's own proxy, so the browser can't fake it
  const ip = getRequestIP({ xForwardedFor: true });
  if (ip) headers.set(PROXY_CLIENT_IP_HEADER, ip);

  return headers;
});

// The headers to send the API on behalf of the request being rendered. Page navigations carry no
// Origin, which the API requires on requests that change state, such as the POST that previews an
// invite. Those requests come from this app's own loaders, which only read, so they're sent with
// this app's origin. An Origin the browser did send (e.g. on a server function's POST) is passed on
export const getServerApiHeaders = createServerOnlyFn((): Record<string, string> => {
  const request = getRequest();
  const headers = toApiHeaders(request.headers);

  if (!headers.has("origin")) headers.set("origin", new URL(request.url).origin);

  return Object.fromEntries(headers);
});

// Forwards a browser request for /api/<path> to the API
export const proxyApiRequest = createServerOnlyFn(async (request: Request, path: string) => {
  const base = `${getServerEnv().API_URL}/`;
  const target = new URL(path + new URL(request.url).search, base);

  // A path with `..` in it could otherwise reach other routes on the API's host with the proxy secret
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
