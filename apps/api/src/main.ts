import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

import games from "./games/routes";

const app = new Hono().basePath("/api");

app.use(logger());

app.use(
  "*",
  cors({
    origin: "http://localhost:5173",
    allowMethods: ["GET", "POST", "PATCH", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    maxAge: 600,
  }),
);

app.route("/games", games);

export default {
  port: 8000,
  fetch: app.fetch,
};
