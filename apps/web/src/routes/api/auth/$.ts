import { createFileRoute } from "@tanstack/react-router";

import { proxyAuthRequest } from "@/auth/server";

// Forwards the browser auth client's requests (sign-in, sign-up, sign-out, get-session, token, …)
// to the API
export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      ANY: ({ request, params }) => proxyAuthRequest(request, params._splat ?? ""),
    },
  },
});
