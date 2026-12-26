import { expoClient } from "@better-auth/expo/client";
import type { BetterAuthClientPlugin } from "better-auth/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

import { config } from "@/config";

// The app's URL scheme (app.json), with nothing after it. Sent as Origin on every request: the
// API only lets requests that change state through from trusted origins, and trusts this one
// alongside the web app's (APP_ORIGINS, docs/adr/0005)
export const APP_ORIGIN = "boardgamelibrary://";

// Sets Origin on Better Auth's requests. Listed after expoClient, which replaces the request's
// headers with a copy that has the session cookie added, so this adds to that copy
const appOrigin = {
  id: "app-origin",
  $InferServerPlugin: {},
  fetchPlugins: [
    {
      id: "app-origin",
      name: "App origin",
      init: async (url, options) => ({
        url,
        options: { ...options, headers: { ...options?.headers, origin: APP_ORIGIN } },
      }),
    },
  ],
} satisfies BetterAuthClientPlugin;

// Signs up, signs in and out, and reads the session, through the web app's /api proxy, as the
// browser does. Better Auth's Expo plugin keeps the session cookie in the device's secure storage
// (Keychain on iOS, Keystore on Android) and sends it with every request
export const authClient = createAuthClient({
  baseURL: `${config.apiUrl}/auth`,
  plugins: [
    expoClient({
      scheme: "boardgamelibrary",
      storagePrefix: "board-game-library",
      storage: SecureStore,
    }),
    appOrigin,
  ],
});

// Asks the API whether the session is still valid, and updates everything that uses useSession()
export function refreshSession() {
  authClient.$store.notify("$sessionSignal");
}

// Headers for calls to the API's own routes (not Better Auth's): the stored session cookie, and
// the app's origin for requests that change state. Never send cookies from the platform's own
// cookie store as well (pass `credentials: "omit"`), or a signed-out session could still be sent
export async function getApiHeaders(): Promise<Record<string, string>> {
  const cookie = await authClient.getCookie();

  return cookie ? { origin: APP_ORIGIN, cookie } : { origin: APP_ORIGIN };
}
