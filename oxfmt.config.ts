import { defineConfig } from "oxfmt";

// The only oxfmt config: every package uses it
export default defineConfig({
  sortImports: {},
  // Generated files, which their tools write in their own style: routeTree.gen.ts by TanStack Router,
  // uniwind-types.d.ts by Uniwind
  ignorePatterns: ["bun.lock", "**/routeTree.gen.ts", "**/uniwind-types.d.ts"],
  sortPackageJson: {
    sortScripts: true,
  },
});
