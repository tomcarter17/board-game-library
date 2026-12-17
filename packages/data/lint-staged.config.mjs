import { defineConfig } from "lint-staged/config";

// Array tasks run in order, so fixes land before formatting and typechecking.
// The function form runs once per commit, without file arguments.
export default defineConfig({
  "*.{ts,tsx,mts}": [
    "oxlint --fix --no-error-on-unmatched-pattern",
    "oxfmt --no-error-on-unmatched-pattern",
    () => "bun run typecheck",
  ],
  "!(*.ts|*.tsx|*.mts)": "oxfmt --no-error-on-unmatched-pattern",
});
