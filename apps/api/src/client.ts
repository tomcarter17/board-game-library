import { hc } from "hono/client";

import type { AppType } from "./app.js";

// Inferring the client type once here (rather than in every consumer) keeps editors fast.
// AppType is a type-only import, so consumers don't pull server code (drizzle, pg) into their bundles.
export type Client = ReturnType<typeof hc<AppType>>;

export const createClient = (...args: Parameters<typeof hc>): Client => hc<AppType>(...args);
