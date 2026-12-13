import { createClient } from "@board-game-library/api/client";
import { createIsomorphicFn } from "@tanstack/react-start";

import { getApiUrl } from "./api-url";
import { getServerApiHeaders } from "./server";

// The API checks the session cookie on every request. In the browser, requests go to this app's
// /api, which forwards them with the cookie (src/routes/api/$.ts). During SSR, they go straight to
// the API, with the visitor's cookie passed on
export const getApiClient = createIsomorphicFn()
  .server(() => createClient(getApiUrl(), { headers: () => getServerApiHeaders() }))
  .client(() => createClient(new URL("/api", window.location.origin).href));
