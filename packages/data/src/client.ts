import type { Client } from "@board-game-library/api/client";

let getClient: (() => Client) | undefined;

// Each app gives the package its API client once, before anything loads data: the web app's works
// on the server and in the browser, and the mobile app's adds the session. A function rather than
// a client, so the web app can build one per server request. Not a React context, because route
// loaders call query functions outside React
export function setApiClient(get: () => Client) {
  getClient = get;
}

export function getApiClient(): Client {
  if (!getClient) {
    throw new Error("Call setApiClient() before using @board-game-library/data");
  }
  return getClient();
}
