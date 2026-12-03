// Local Bun server entrypoint. On Vercel, src/app.ts is picked up directly.
import app from "./app";

export default {
  port: 8000,
  fetch: app.fetch,
};
