// Local Bun server entrypoint. On Vercel, src/app.ts is picked up directly.
import app from "./app.js";

export default {
  // PORT lets the E2E tests run a second API alongside the dev server (apps/e2e)
  port: Number(process.env.PORT) || 8000,
  fetch: app.fetch,
};
