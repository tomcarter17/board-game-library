import { createMiddleware } from "hono/factory";

import type { Auth } from "./better-auth";

export interface AuthVariables {
  // The signed-in user's ID, the same as users.id
  userId: string;
}

export interface SessionLookup {
  // null when the request has no valid session
  userId: string | null;
  // Better Auth renews the session cookie as it's used; these pass that on to the browser
  setCookies: string[];
}

// Reads the session from the request's cookie, checking it against the sessions table, so signing
// out or deleting a user takes effect on the very next request
export function createSessionLookup(auth: Auth) {
  return async (headers: Headers): Promise<SessionLookup> => {
    const { headers: responseHeaders, response } = await auth.api.getSession({
      headers,
      returnHeaders: true,
    });

    return { userId: response?.user.id ?? null, setCookies: responseHeaders.getSetCookie() };
  };
}

const unauthorized = { error: "Unauthorized" } as const;

// Rejects requests without a valid session. The session cookie lives on the web app's domain, and
// reaches the API because every request comes through the web app (requireProxy)
export function requireSession(lookUpSession: (headers: Headers) => Promise<SessionLookup>) {
  return createMiddleware<{ Variables: AuthVariables }>(async (c, next) => {
    const { userId, setCookies } = await lookUpSession(c.req.raw.headers);

    for (const cookie of setCookies) {
      c.header("Set-Cookie", cookie, { append: true });
    }

    if (!userId) {
      return c.json(unauthorized, 401);
    }

    c.set("userId", userId);

    await next();
  });
}
