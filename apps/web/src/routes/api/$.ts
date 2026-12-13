import { createFileRoute } from "@tanstack/react-router";

import { proxyApiRequest } from "@/api/server";

// Forwards the browser's API requests, including the auth client's (sign-in, sign-out, …), to the
// API, along with the session cookie
export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      ANY: ({ request, params }) => proxyApiRequest(request, params._splat ?? ""),
    },
  },
});
