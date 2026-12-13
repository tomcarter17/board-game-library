import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { dbEnv as env } from "./env";
import * as schema from "./schema";

const pool = new Pool({
  database: env.POSTGRES_DB,
  host: env.POSTGRES_HOST,
  password: env.POSTGRES_PASSWORD,
  port: env.POSTGRES_PORT,
  ssl: env.POSTGRES_SSL,
  user: env.POSTGRES_USER,
});

export const db = drizzle({ client: pool, schema });

export type DrizzleDb = typeof db;

// The `tx` a db.transaction callback receives
export type DrizzleTransaction = Parameters<Parameters<DrizzleDb["transaction"]>[0]>[0];
