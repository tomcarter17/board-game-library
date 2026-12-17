import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { logger } from "hono/logger";

import { DrizzleAccountRepository } from "./account/repository";
import { createAccountRoutes } from "./account/routes";
import { requireAllowedOrigin } from "./allowed-origins";
import { createAuth } from "./auth/better-auth";
import { createSessionLookup, requireSession } from "./auth/middleware";
import { BggGameCatalog } from "./bgg/catalog";
import { BggApiClient } from "./bgg/client";
import { createCatalogRoutes } from "./catalog/routes";
import { db } from "./db/db";
import { env } from "./env";
import { DrizzleGameRepository } from "./games/repository";
import { createGameRoutes } from "./games/routes";
import { GameUpcClient } from "./gameupc/client";
import { createInviteRoutes } from "./groups/invite-routes";
import { DrizzleGroupRepository } from "./groups/repository";
import { createGroupRoutes } from "./groups/routes";
import { DrizzleProfileRepository } from "./profiles/repository";
import { createProfileRoutes } from "./profiles/routes";
import { requireProxy } from "./proxy/require-proxy";

const accountRepository = new DrizzleAccountRepository(db);
const gameRepository = new DrizzleGameRepository(db);
const profileRepository = new DrizzleProfileRepository(db);
const groupRepository = new DrizzleGroupRepository(db);
// The game catalog is backed by BoardGameGeek, and is off until a BGG token is configured. Barcode
// lookup also needs a GameUPC key
const gameCatalog = env.BGG_API_TOKEN
  ? new BggGameCatalog(
      new BggApiClient({ token: env.BGG_API_TOKEN }),
      env.GAMEUPC_API_KEY
        ? new GameUpcClient({ baseUrl: env.GAMEUPC_API_URL, apiKey: env.GAMEUPC_API_KEY })
        : null,
    )
  : null;

const auth = createAuth(db, {
  baseUrl: env.WEB_ORIGIN,
  appOrigins: env.APP_ORIGINS,
  secret: env.AUTH_SECRET,
});

const app = new Hono().basePath("/api");

app.use(logger());

// Public, so tools such as the end-to-end tests can tell the API is up
app.get("/health", (c) => c.json({ status: "ok" }));

// Every client reaches the API through the web app: browsers and native apps through its /api
// proxy, and server-side rendering directly. So there's no CORS: every request the API answers
// comes from the web app's server (docs/adr/0003, 0005)
app.use(requireProxy(env.PROXY_SECRET));

// Sign-up, sign-in and sessions
app.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw));

// Typed without the /api prefix so clients use the same base URL as before (…/api)
const routes = new Hono()
  .use(requireAllowedOrigin([env.WEB_ORIGIN, ...env.APP_ORIGINS]))
  .use(requireSession(createSessionLookup(auth)))
  .route("/account", createAccountRoutes(accountRepository))
  .route("/catalog", createCatalogRoutes(gameCatalog))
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
