// Headers the web app's /api/auth proxy adds when it forwards a browser's request to the API.
// Shared with the web app (`@board-game-library/api/auth-proxy-headers`)

// Carries AUTH_PROXY_SECRET. The API answers /api/auth requests only when it matches
export const AUTH_PROXY_SECRET_HEADER = "x-auth-proxy-secret";

// The browser's IP address, for rate limiting. Without it, every request would appear to come from
// the web app's server, and all users would share one limit
export const AUTH_CLIENT_IP_HEADER = "x-auth-client-ip";
