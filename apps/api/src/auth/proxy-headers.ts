// Headers the web app adds to every request it sends the API, whether forwarded from the browser by
// its /api proxy or made during server-side rendering. Shared with the web app
// (`@board-game-library/api/auth-proxy-headers`)

// Carries AUTH_PROXY_SECRET. The API answers only requests where it matches (require-proxy.ts)
export const AUTH_PROXY_SECRET_HEADER = "x-auth-proxy-secret";

// The browser's IP address, for rate limiting. Without it, every request would appear to come from
// the web app's server, and all users would share one limit
export const AUTH_CLIENT_IP_HEADER = "x-auth-client-ip";
