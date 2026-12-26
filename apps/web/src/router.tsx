import { setApiClient } from "@board-game-library/data";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { getApiClient } from "./api/client";
import { routeTree } from "./routeTree.gen";
import { getCspNonce } from "./security/content-security-policy";

export function getRouter() {
  // The shared data layer calls the API with this app's client: per request on the server, and
  // through this app's /api proxy in the browser
  setApiClient(getApiClient);

  const queryClient = new QueryClient();
  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    ssr: { nonce: getCspNonce() },
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient,
  });

  return router;
}
