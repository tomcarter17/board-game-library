export default {
  "*.{ts,tsx}": ["bun lint:fix", "bun format"],
  "**/*.ts?(x)": () => ["bun typecheck", "bun run test"],
};
