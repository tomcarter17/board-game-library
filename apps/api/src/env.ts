import * as z from "zod";

const envSchema = z.object({
  // Comma-separated origins the browser may call the API from (CORS)
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.url()).min(1)),
  POSTGRES_DB: z.string().min(1),
  POSTGRES_HOST: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(1),
  POSTGRES_PORT: z.coerce.number().int().positive(),
  // Hosted Postgres (Neon) requires TLS; the local Docker database doesn't support it
  POSTGRES_SSL: z.stringbool().default(false),
  POSTGRES_USER: z.string().min(1),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
