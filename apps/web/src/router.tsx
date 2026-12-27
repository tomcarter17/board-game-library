import { setApiClient } from "@board-game-library/data";
import { defaultShouldDehydrateQuery, QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { getApiClient } from "./api/client";
import ErrorPage from "./features/errors/components/error-page";
import NotFoundPage from "./features/errors/components/not-found-page";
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
    defaultErrorComponent: ErrorPage,
    defaultNotFoundComponent: NotFoundPage,
    ssr: { nonce: getCspNonce() },
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient,
    // Send the browser only the data that loaded. By default it also gets failed requests' errors, and
    // ones still running when another failed, which then fail there as uncaught errors
    dehydrateOptions: { shouldDehydrateQuery: defaultShouldDehydrateQuery },
  });

  return router;
}
