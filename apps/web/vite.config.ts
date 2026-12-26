import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

import { SECURITY_HEADERS } from "./src/security/headers.ts";
import { sharedUi } from "./vite/shared-ui.ts";

export default defineConfig({
  server: {
    port: 3000,
  },
  // nitro() turns the TanStack Start build into deployable output. It auto-selects the vercel preset on
  // Vercel's builders; the GitHub Actions deploy sets NITRO_PRESET=vercel (.github/workflows/deploy.yml)
  plugins: [
    devtools(),
    tanstackStart(),
    nitro({ routeRules: { "/**": { headers: SECURITY_HEADERS } } }),
    viteReact(),
    sharedUi(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  ssr: {
    // Bundled for the server too, so their react-native imports get Uniwind's alias to
    // react-native-web. Node would load the real React Native, which it can't parse
    noExternal: ["uniwind", "react-native-web", /^@rn-primitives\//],
  },
});
