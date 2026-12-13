import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";

import { createOriginMatcher } from "./allowed-origins.js";
import { createAuth } from "./auth/better-auth.js";
import { createSigningKeys, requireAuth } from "./auth/middleware.js";
import { requireAuthProxy } from "./auth/require-auth-proxy.js";
import { db } from "./db/db.js";
import { env } from "./env.js";
import { DrizzleGameRepository } from "./games/repository.js";
import { createGameRoutes } from "./games/routes.js";
import { createInviteRoutes } from "./groups/invite-routes.js";
import { DrizzleGroupRepository } from "./groups/repository.js";
import { createGroupRoutes } from "./groups/routes.js";
import { DrizzleProfileRepository } from "./profiles/repository.js";
import { createProfileRoutes } from "./profiles/routes.js";

const gameRepository = new DrizzleGameRepository(db);
const profileRepository = new DrizzleProfileRepository(db);
const groupRepository = new DrizzleGroupRepository(db);

const auth = createAuth(db, {
  baseUrl: env.AUTH_BASE_URL,
  secret: env.AUTH_SECRET,
  trustedOrigins: env.ALLOWED_ORIGINS,
});

const app = new Hono().basePath("/api");

app.use(logger());

app.use(
  "*",
  cors({
    origin: createOriginMatcher(env.ALLOWED_ORIGINS),
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    maxAge: 600,
  }),
);

// Sign-up, sign-in, sessions and tokens. Reached only through the web app's proxy
app.on(["GET", "POST"], "/auth/*", requireAuthProxy(env.AUTH_PROXY_SECRET), (c) =>
  auth.handler(c.req.raw),
);

const signingKeys = createSigningKeys(() => auth.api.getJwks());
const tokenClaims = { issuer: env.AUTH_BASE_URL, audience: env.AUTH_BASE_URL };

// Typed without the /api prefix so clients use the same base URL as before (…/api)
const routes = new Hono()
  // After CORS, so preflight requests (which carry no token) are answered before this runs
  .use(requireAuth(signingKeys, tokenClaims))
  .route("/games", createGameRoutes(gameRepository))
  .route("/groups", createGroupRoutes(groupRepository, profileRepository))
  .route("/invites", createInviteRoutes(groupRepository, profileRepository))
  .route("/profile", createProfileRoutes(profileRepository));

app.route("/", routes);

app.notFound((c) => c.json({ error: "Not Found" }, 404));

app.onError((error, c) => {
  // Errors Hono raises deliberately (e.g. malformed JSON bodies) already carry a status
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  console.error(error);

  return c.json({ error: "Internal Server Error" }, 500);
});

export type AppType = typeof routes;

export default app;
