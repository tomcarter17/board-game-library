import * as z from "zod";

// Only what the database connection needs. Kept apart from the app's env (src/env.ts) because
// drizzle-kit loads this from drizzle.config.ts, and the deploy workflow's migration step only
// has the Postgres variables
export const dbEnvSchema = z.object({
  POSTGRES_DB: z.string().min(1),
  POSTGRES_HOST: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),
  POSTGRES_PORT: z.coerce.number().int().positive(),
  // Hosted Postgres (Neon) requires TLS; the local Docker database doesn't support it
  POSTGRES_SSL: z.stringbool().default(false),
  POSTGRES_USER: z.string().min(1),
});

export function parseEnv<T extends z.ZodType>(schema: T): z.output<T> {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

export const dbEnv = parseEnv(dbEnvSchema);
