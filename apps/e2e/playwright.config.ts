import { randomBytes } from "node:crypto";

import { defineConfig, devices } from "@playwright/test";

// Not the dev servers' ports (3000 and 8000), so a running dev server, which uses the dev database,
// is never mistaken for the one under test
const WEB_PORT = 3100;
const API_PORT = 8100;
const WEB_URL = `http://localhost:${WEB_PORT}`;
const API_URL = `http://localhost:${API_PORT}/api`;

const isCI = !!process.env.CI;

// Set by scripts/run.ts for the temporary database it creates
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Run the tests with \`bun run e2e\`, which sets it up.`);
  }
  return value;
}

const database = new URL(requireEnv("E2E_DATABASE_URL"));
// scripts/test-database.ts sets sslmode=disable: neither CI's Postgres nor the Docker one has TLS
const databaseSsl = database.searchParams.get("sslmode") !== "disable";

// Fresh for each run: they only need to match between the API and the web app
const proxySecret = randomBytes(32).toString("base64");

const browserUse = {
  ...devices["Desktop Chrome"],
  // In CI, use the Google Chrome preinstalled on the GitHub runner, as the web app's unit tests do
  ...(isCI ? { channel: "chrome" } : {}),
};

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: WEB_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      // Signs up the users tests share out between them (tests/user-pool.ts)
      name: "setup",
      testMatch: /\.setup\.ts$/,
      use: browserUse,
    },
    {
      name: "chromium",
      dependencies: ["setup"],
      use: browserUse,
    },
  ],
  webServer: [
    {
      name: "API",
      command: "bun src/main.ts",
      cwd: "../api",
      url: `${API_URL}/health`,
      reuseExistingServer: false,
      env: {
        PORT: String(API_PORT),
        WEB_ORIGIN: WEB_URL,
        // The mobile app's origin, which tests/mobile-client.spec.ts sends as the app does
        APP_ORIGINS: "boardgamelibrary://",
        AUTH_SECRET: randomBytes(32).toString("base64"),
        PROXY_SECRET: proxySecret,
        POSTGRES_HOST: database.hostname,
        POSTGRES_PORT: database.port || "5432",
        POSTGRES_DB: database.pathname.slice(1),
        POSTGRES_USER: decodeURIComponent(database.username),
        POSTGRES_PASSWORD: decodeURIComponent(database.password),
        POSTGRES_SSL: String(databaseSsl),
      },
    },
    {
      name: "Web",
      // A production build, as deployed, rather than the dev server
      command: "bun --bun vite build && bun .output/server/index.mjs",
      cwd: "../web",
      url: WEB_URL,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        PORT: String(WEB_PORT),
        API_URL,
        PROXY_SECRET: proxySecret,
      },
    },
  ],
});
