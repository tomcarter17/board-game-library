import { createClient } from "@board-game-library/api/client";
import { createIsomorphicFn } from "@tanstack/react-start";

import { getApiRequestHeaders, getServerEnv } from "./server-env";

// The API sits behind Vercel Authentication. During SSR we call it directly with the bypass header;
// in the browser we go through the same-origin /api proxy route (src/routes/api/$.ts), which the
// visitor's login to this app already covers.
export const getApiClient = createIsomorphicFn()
  .server(() => createClient(getServerEnv().API_URL, { headers: getApiRequestHeaders() }))
  .client(() => createClient(new URL("/api", window.location.origin).href));
