import { defineConfig } from "oxfmt";

export default defineConfig({
  experimentalSortImports: {},
  ignorePatterns: ["bun.lock"],
  sortPackageJson: {
    sortScripts: true,
  },
});
