import { defineConfig } from "oxlint";

export default defineConfig({
  options: {
    typeAware: true,
    typeCheck: true,
    // Warnings fail the run too, so nothing oxlint finds can slip through CI
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
  },
  plugins: ["eslint", "import", "oxc", "promise", "typescript", "unicorn"],
  rules: {
    "import/no-cycle": "error",
    "typescript/consistent-type-imports": "error",
    // A switch over a union must handle every member, so adding one flags every switch to update
    "typescript/switch-exhaustiveness-check": "error",
  },
});
