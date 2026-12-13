// `bun run e2e`: creates a temporary database, runs Playwright against it, then drops it.
// Extra arguments go to `playwright test`, e.g. `bun run e2e tests/groups.spec.ts --headed`
import { createTestDatabase, dropTestDatabase } from "./test-database";

const runId = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_RUN_ID}_${process.env.GITHUB_RUN_ATTEMPT ?? "1"}`
  : `local_${Date.now()}`;

// Ctrl+C reaches Playwright too, which stops by itself. Ignoring it here lets the run finish
// cleaning up instead of leaving the database behind
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => console.log(`\nReceived ${signal}, stopping…`));
}

console.log(`Creating a database for run ${runId}…`);
const database = await createTestDatabase(runId);
console.log(`Created ${database.name}, with migrations applied`);

let exitCode = 1;
try {
  const playwright = Bun.spawn(["playwright", "test", ...process.argv.slice(2)], {
    env: { ...process.env, E2E_DATABASE_URL: database.url },
    stdio: ["inherit", "inherit", "inherit"],
  });
  exitCode = await playwright.exited;
} finally {
  console.log(`Dropping database ${database.name}…`);
  await dropTestDatabase(database.name);
}

process.exit(exitCode);
