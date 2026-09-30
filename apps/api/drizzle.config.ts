import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./src/db/migrations",
  schema: "./src/**/models.ts",
  dialect: "postgresql",
  dbCredentials: {
    port: Number(process.env.POSTGRES_PORT),
    database: process.env.POSTGRES_DB!,
    user: process.env.POSTGRES_USER!,
    password: process.env.POSTGRES_PASSWORD!,
    host: process.env.POSTGRES_HOST!,
  },
  strict: true,
});
