// Creates and deletes the temporary Neon branch an E2E run uses: its own database and its own
// Neon Auth, so tests never touch production data or production sign-in.
//
// Each run's branch is a child of one long-lived base branch, `e2e-base`:
// - The base is schema-only. A branch copied from production would carry production's users and
//   Neon Auth signing keys, and tokens issued on it would be accepted by the production API.
// - The base has Neon Auth turned on, so every child gets its own auth endpoint straight away.
// - Neon allows 3 root branches per project on the Free plan, production included, and schema-only
//   branches are root branches. Children of the base aren't, so runs can overlap.
// The base is created the first time it's needed. See BGL-21
import { $ } from "bun";
import pg from "pg";
import * as z from "zod";

// Not a secret: it's part of the Neon console URL. NEON_PROJECT_ID overrides it
const DEFAULT_PROJECT_ID = "winter-paper-89291299";
const PRODUCTION_BRANCH = "production";
const BASE_BRANCH = "e2e-base";
// Every run's branch name starts with this, and deleteTestBranch refuses any other branch
const RUN_BRANCH_PREFIX = "e2e-run-";
const DATABASE = "neondb";
const ROLE = "neondb_owner";
// Neon deletes a run's branch after this even if the run never gets to clean up, e.g. a cancelled job
const BRANCH_LIFETIME_MS = 60 * 60 * 1000;
const WAIT_TIMEOUT_MS = 2 * 60 * 1000;
const WAIT_INTERVAL_MS = 2000;

const API_DIR = new URL("../../api/", import.meta.url).pathname;

// neonctl falls back to the default branch, production, when --branch is empty. A branch ID that
// doesn't look like one must never reach it
const branchIdSchema = z.string().regex(/^br-[a-z0-9-]+$/, "Expected a Neon branch ID");
const branchSchema = z.object({
  id: branchIdSchema,
  name: z.string(),
  default: z.boolean(),
  created_at: z.string(),
});
const createdBranchSchema = z.object({ branch: branchSchema });
const operationSchema = z.object({ branch_id: z.string().optional(), status: z.string() });
const authSchema = z.object({ base_url: z.url(), jwks_url: z.url() });

type Auth = z.infer<typeof authSchema>;

export interface TestBranch {
  id: string;
  name: string;
  databaseUrl: string;
  authBaseUrl: string;
  authJwksUrl: string;
}

const projectId = () => process.env.NEON_PROJECT_ID ?? DEFAULT_PROJECT_ID;

// Every neonctl call goes through here. Uses NEON_API_KEY when set (CI), otherwise neonctl's own login
async function neonctl(args: string[]): Promise<unknown> {
  const result = await $`neonctl ${args} --project-id ${projectId()} --output json`
    .quiet()
    .nothrow();

  if (result.exitCode !== 0) {
    throw new Error(`neonctl ${args.slice(0, 2).join(" ")} failed:\n${result.stderr.toString()}`);
  }

  const output = result.stdout.toString().trim();
  return output ? JSON.parse(output) : undefined;
}

async function waitFor<T>(description: string, check: () => Promise<T | undefined>): Promise<T> {
  const deadline = Date.now() + WAIT_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const result = await check();
    if (result !== undefined) return result;
    await Bun.sleep(WAIT_INTERVAL_MS);
  }

  throw new Error(`Timed out waiting for ${description}`);
}

// Changing a branch while Neon is still setting it up fails with "Resource is locked". neonctl then
// retries, and the retry can trip over what the first attempt half-did, e.g. "role with that name
// already exists" from `neon-auth enable`. So wait until the branch is idle first
async function waitForBranchIdle(id: string) {
  await waitFor(`branch ${id} to finish its operations`, async () => {
    const operations = z.array(operationSchema).parse(await neonctl(["operations", "list"]));
    const busy = operations.some(
      (operation) =>
        operation.branch_id === id &&
        !["finished", "skipped", "cancelled", "failed"].includes(operation.status),
    );
    return busy ? undefined : true;
  });
}

// The branch's Neon Auth URLs, or undefined while it has none
async function getAuth(id: string): Promise<Auth | undefined> {
  const result =
    await $`neonctl neon-auth status --branch ${branchIdSchema.parse(id)} --project-id ${projectId()} --output json`
      .quiet()
      .nothrow();
  const output = result.stdout.toString().trim();

  // Prints a plain-text message instead of JSON when the branch has no Neon Auth
  if (result.exitCode !== 0 || !output.startsWith("{")) return undefined;
  return authSchema.parse(JSON.parse(output));
}

async function findBranch(name: string) {
  const branches = z.array(branchSchema).parse(await neonctl(["branches", "list"]));
  // Oldest first, so concurrent runs that both created a base agree on which one to use
  return branches
    .filter((branch) => branch.name === name)
    .toSorted((a, b) => a.created_at.localeCompare(b.created_at))[0];
}

async function ensureBaseBranch(): Promise<string> {
  let base = await findBranch(BASE_BRANCH);

  if (!base) {
    console.log(`Creating the ${BASE_BRANCH} branch, which every run's branch is made from…`);
    try {
      ({ branch: base } = createdBranchSchema.parse(
        await neonctl([
          "branches",
          "create",
          "--name",
          BASE_BRANCH,
          "--parent",
          PRODUCTION_BRANCH,
          "--schema-only",
        ]),
      ));
    } catch (error) {
      // Another run may have created it in the meantime
      base = await findBranch(BASE_BRANCH);
      if (!base) throw error;
    }
  }

  if (!(await getAuth(base.id))) {
    await waitForBranchIdle(base.id);
    // Defaults are what the tests need: email and password, no email verification, any localhost origin
    try {
      await neonctl(["neon-auth", "enable", "--branch", base.id, "--database-name", DATABASE]);
    } catch (error) {
      // Another run may have enabled it in the meantime
      if (!(await getAuth(base.id))) throw error;
    }
  }

  return base.id;
}

// Each run's branch starts with the base's copy of production's tables but no Drizzle migration log,
// so migrating it as it is tries to create every table again. Start from an empty app schema instead,
// which also checks that every migration applies from scratch. Neon Auth's `neon_auth` schema stays
async function resetAppSchema(databaseUrl: string) {
  // verify-full is what pg does for Neon's sslmode=require anyway; saying so silences its warning
  const url = new URL(databaseUrl);
  url.searchParams.set("sslmode", "verify-full");
  const client = new pg.Client({ connectionString: url.href });
  await client.connect();

  try {
    await client.query(`
      DROP SCHEMA IF EXISTS drizzle CASCADE;
      DROP SCHEMA public CASCADE;
      CREATE SCHEMA public;
    `);
  } finally {
    await client.end();
  }
}

async function migrate(databaseUrl: string) {
  const url = new URL(databaseUrl);
  const result = await $`bun run db:migrate`
    .cwd(API_DIR)
    .env({
      ...process.env,
      POSTGRES_HOST: url.hostname,
      POSTGRES_PORT: url.port || "5432",
      POSTGRES_DB: url.pathname.slice(1),
      POSTGRES_USER: decodeURIComponent(url.username),
      POSTGRES_PASSWORD: decodeURIComponent(url.password),
      POSTGRES_SSL: "true",
    })
    .quiet()
    .nothrow();

  if (result.exitCode !== 0) {
    throw new Error(`Migrations failed:\n${result.stdout.toString()}${result.stderr.toString()}`);
  }
}

export async function createTestBranch(runId: string): Promise<TestBranch> {
  const baseId = await ensureBaseBranch();
  const name = `${RUN_BRANCH_PREFIX}${runId}`;
  // Whole seconds: Neon expects RFC 3339 without fractional seconds
  const expiresAt = new Date(Date.now() + BRANCH_LIFETIME_MS).toISOString().replace(/\.\d+Z$/, "Z");

  const {
    branch: { id },
  } = createdBranchSchema.parse(
    await neonctl([
      "branches",
      "create",
      "--name",
      name,
      "--parent",
      baseId,
      "--expires-at",
      expiresAt,
    ]),
  );

  try {
    // Children of a branch with Neon Auth get their own, with their own URL and users
    const auth = await waitFor(`Neon Auth on branch ${id}`, () => getAuth(id));

    const connection =
      await $`neonctl connection-string ${id} --project-id ${projectId()} --database-name ${DATABASE} --role-name ${ROLE}`.quiet();
    const databaseUrl = connection.stdout.toString().trim();

    await resetAppSchema(databaseUrl);
    await migrate(databaseUrl);

    return { id, name, databaseUrl, authBaseUrl: auth.base_url, authJwksUrl: auth.jwks_url };
  } catch (error) {
    await deleteTestBranch(id);
    throw error;
  }
}

// Checks the branch really is a run's branch before deleting it, since the API key can delete any
// branch, including production and the base
export async function deleteTestBranch(id: string) {
  const branch = branchSchema.parse(await neonctl(["branches", "get", branchIdSchema.parse(id)]));

  if (branch.default || !branch.name.startsWith(RUN_BRANCH_PREFIX)) {
    throw new Error(
      `Refusing to delete branch ${id} (${branch.name}): it isn't an E2E run's branch`,
    );
  }

  await neonctl(["branches", "delete", id]);
}
