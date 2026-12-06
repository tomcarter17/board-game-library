import {
  createAuthServer,
  extractNeonAuthCookies,
  handleAuthProxyRequest,
  type NeonAuthServer,
  type RequestContext,
} from "@neon/auth/server";
import { createServerOnlyFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader, setCookie } from "@tanstack/react-start/server";
import * as z from "zod";

import { getServerEnv } from "@/api/server-env";

// Lax rather than the toolkit's `strict` default, so following a link to the app from another site
// still sends the session cookie and doesn't bounce a signed-in user to the sign-in page
const SAME_SITE = "lax";

// Bridges the in-flight TanStack Start request to the Neon Auth server toolkit
function createRequestContext(): RequestContext {
  return {
    getCookies: () => extractNeonAuthCookies(getRequestHeader("cookie") ?? ""),
    setCookie: (name, value, options) => setCookie(name, value, options),
    getHeader: (name) => getRequest().headers.get(name),
    // Server functions and SSR requests have no Origin header, so fall back to the request's own
    getOrigin: () => getRequestHeader("origin") ?? new URL(getRequest().url).origin,
    getFramework: () => "tanstack-start",
  };
}

let authServer: NeonAuthServer | undefined;

// Server-side Neon Auth client for the current request, e.g. `getAuthServer().getSession()`
export const getAuthServer = createServerOnlyFn((): NeonAuthServer => {
  if (!authServer) {
    const { NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET } = getServerEnv();
    authServer = createAuthServer({
      baseUrl: NEON_AUTH_BASE_URL,
      context: createRequestContext,
      cookieSecret: NEON_AUTH_COOKIE_SECRET,
      sameSite: SAME_SITE,
    });
  }

  return authServer;
});

// Forwards a browser request for /api/auth/<path> to Neon Auth, keeping its cookies first-party
export const proxyAuthRequest = createServerOnlyFn((request: Request, path: string) => {
  const { NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET } = getServerEnv();

  return handleAuthProxyRequest({
    request,
    path,
    baseUrl: NEON_AUTH_BASE_URL,
    cookieSecret: NEON_AUTH_COOKIE_SECRET,
    sameSite: SAME_SITE,
  });
});

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
}

// The signed-in user for the current request, or null
export const getSessionUser = createServerOnlyFn(async (): Promise<SessionUser | null> => {
  const { data } = await getAuthServer().getSession();
  if (!data?.user) return null;

  const { id, name, email, image } = data.user;
  return { id, name, email, image: image ?? null };
});

const tokenResponseSchema = z.object({ token: z.string().min(1) });

// The toolkit proxies Better Auth's /token endpoint, but its types don't include it
type WithTokenEndpoint = { token: () => Promise<{ data: unknown }> };

// Short-lived JWT for calling the API on behalf of the current request's user, or null.
// Deliberately not cached: this module is shared by every request the server handles
export const getServerAuthToken = createServerOnlyFn(async (): Promise<string | null> => {
  const { data } = await (getAuthServer() as unknown as WithTokenEndpoint).token();
  return tokenResponseSchema.safeParse(data).data?.token ?? null;
});
