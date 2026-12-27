import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

import { sharedUi } from "./vite/shared-ui.ts";

export default defineConfig({
  plugins: [react(), sharedUi()],
  resolve: {
    tsconfigPaths: true,
  },
  // Pre-bundled up front: otherwise Vite discovers it mid-run (first used by renderWithRouter),
  // reloads, and the tests running at the time see two copies of React
  optimizeDeps: {
    include: ["@tanstack/react-router", "@mui/icons-material/ErrorOutlineRounded"],
  },
  test: {
    browser: {
      enabled: true,
      // In CI, use the Google Chrome preinstalled on the GitHub runner instead of
      // downloading Playwright's Chromium. Locally, Playwright's bundled browser is used.
      provider: playwright({
        launchOptions: process.env.CI ? { channel: "chrome" } : {},
      }),
      instances: [{ browser: "chromium" }],
    },
  },
});
