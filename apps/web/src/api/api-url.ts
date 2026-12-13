// Inlined at build time, so it's public. Includes the API's /api prefix
export function getApiUrl(): string {
  const url: unknown = import.meta.env.VITE_API_URL;
  if (typeof url !== "string" || !url) throw new Error("VITE_API_URL is not set");
  return url;
}
