import { defineConfig } from "drizzle-kit";

import { dbEnv as env } from "./src/db/env.js";

export default defineConfig({
  out: "./src/db/migrations",
  schema: "./src/**/models.ts",
  dialect: "postgresql",
  dbCredentials: {
    port: env.POSTGRES_PORT,
    database: env.POSTGRES_DB,
    user: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    host: env.POSTGRES_HOST,
    ssl: env.POSTGRES_SSL,
  },
  strict: true,
});
