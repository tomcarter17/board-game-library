import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3000,
  },
  // nitro() turns the TanStack Start build into deployable output. It auto-selects the vercel preset on
  // Vercel's builders; the GitHub Actions deploy sets NITRO_PRESET=vercel (.github/workflows/deploy.yml)
  plugins: [devtools(), tanstackStart(), nitro(), viteReact()],
  resolve: {
    tsconfigPaths: true,
  },
});
