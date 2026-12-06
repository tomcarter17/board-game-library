import * as z from "zod";

const envSchema = z.object({
  // Comma-separated origins the browser may call the API from (CORS). `*` matches within one
  // hostname label, e.g. https://my-app-*-my-team.vercel.app (see allowed-origins.ts)
  ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.string().regex(/^https?:\/\/[a-z0-9*.:-]+$/, "Expected an origin")).min(1)),
  // Signing keys of the Neon Auth branch, used to verify the Bearer tokens on every request
  NEON_AUTH_JWKS_URL: z.url(),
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
