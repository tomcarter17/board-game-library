import { defineConfig } from "oxlint";

export default defineConfig({
  options: {
    typeAware: true,
    typeCheck: true,
  },
  plugins: ["eslint", "import", "oxc", "promise", "typescript", "unicorn"],
  rules: {
    "import/no-cycle": "error",
    "typescript/consistent-type-imports": "error",
  },
});
