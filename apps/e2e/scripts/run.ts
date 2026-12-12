// `bun run e2e`: creates a temporary Neon branch, runs Playwright against it, then deletes it.
// Extra arguments go to `playwright test`, e.g. `bun run e2e tests/groups.spec.ts --headed`
import { createTestBranch, deleteTestBranch } from "./neon-branch";

const runId = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT ?? "1"}`
  : `local-${Date.now()}`;

// Ctrl+C reaches Playwright too, which stops by itself. Ignoring it here lets the run finish
// cleaning up instead of leaving the branch behind until it expires
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => console.log(`\nReceived ${signal}, stopping…`));
}

console.log(`Creating a Neon branch for run ${runId}…`);
const branch = await createTestBranch(runId);
console.log(`Created ${branch.name} (${branch.id}), with migrations applied`);

let exitCode = 1;
try {
  const playwright = Bun.spawn(["playwright", "test", ...process.argv.slice(2)], {
    env: {
      ...process.env,
      E2E_DATABASE_URL: branch.databaseUrl,
      E2E_NEON_AUTH_BASE_URL: branch.authBaseUrl,
      E2E_NEON_AUTH_JWKS_URL: branch.authJwksUrl,
    },
    stdio: ["inherit", "inherit", "inherit"],
  });
  exitCode = await playwright.exited;
} finally {
  console.log(`Deleting Neon branch ${branch.id}…`);
  await deleteTestBranch(branch.id);
}

process.exit(exitCode);
