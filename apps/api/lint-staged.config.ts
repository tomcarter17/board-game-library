export default {
  "*.ts": ["bun lint:fix", "bun format"],
  "**/*.ts?(x)": () => "bun typecheck",
};
