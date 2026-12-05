const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Turns ALLOWED_ORIGINS entries into a CORS origin check. Entries are exact origins, or patterns
// where `*` stands for one or more letters, digits or hyphens within a single hostname label, e.g.
// `https://my-app-*-my-team.vercel.app` for Vercel preview deployments. A `*` never matches a `.`,
// so a pattern can't be stretched across subdomains
export function createOriginMatcher(allowedOrigins: string[]) {
  const patterns = allowedOrigins.map(
    (allowed) => new RegExp(`^${allowed.split("*").map(escapeRegExp).join("[a-z0-9-]+")}$`),
  );

  // Hono's cors() sends back the returned origin, or no CORS headers for null
  return (origin: string): string | null =>
    patterns.some((pattern) => pattern.test(origin)) ? origin : null;
}
