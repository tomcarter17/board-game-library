import { defineConfig } from "oxlint";

import baseConfig from "../../oxlint.config.ts";

export default defineConfig({
  extends: [baseConfig],
  ignorePatterns: ["./src/routeTree.gen.ts"],
  plugins: ["jsx-a11y", "react"],
  rules: {
    "react/rules-of-hooks": "error",
  },
  env: {
    browser: true,
  },
});
