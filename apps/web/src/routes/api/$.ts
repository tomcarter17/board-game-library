import { createFileRoute } from "@tanstack/react-router";

import { getApiRequestHeaders, getServerEnv } from "@/api/server-env";

// Hop-by-hop or connection-specific headers that mustn't be copied between the two requests
const DROPPED_REQUEST_HEADERS = ["host", "connection", "content-length", "cookie"];
// fetch() has already decoded the body, so the original encoding and length no longer apply
const DROPPED_RESPONSE_HEADERS = ["content-encoding", "content-length", "transfer-encoding"];

async function proxyToApi({ request, params }: { request: Request; params: { _splat?: string } }) {
  const { API_URL } = getServerEnv();
  const target = new URL(`${API_URL.replace(/\/$/, "")}/${params._splat ?? ""}`);
  target.search = new URL(request.url).search;

  const headers = new Headers(request.headers);
  // Cookies are dropped so this app's own Vercel login cookie isn't sent on to the API
  for (const name of DROPPED_REQUEST_HEADERS) headers.delete(name);
  for (const [name, value] of Object.entries(getApiRequestHeaders())) headers.set(name, value);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });

  const responseHeaders = new Headers(upstream.headers);
  for (const name of DROPPED_RESPONSE_HEADERS) responseHeaders.delete(name);

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

// Forwards browser requests for /api/* to the API, adding the Vercel Authentication bypass header
export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      ANY: proxyToApi,
    },
  },
});
