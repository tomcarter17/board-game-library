import { createClient } from "@board-game-library/api/client";

import { getApiHeaders } from "@/auth/client";
import { config } from "@/config";

// Calls the API through the web app's /api proxy, with the session cookie and the app's origin on
// every request (docs/adr/0005). credentials: "omit" stops the platform's own cookie store sending a
// stale session alongside
export const apiClient = createClient(config.apiUrl, {
  headers: getApiHeaders,
  init: { credentials: "omit" },
});
