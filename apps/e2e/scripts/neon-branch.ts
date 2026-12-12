// Creates and deletes the temporary Neon branch an E2E run uses: its own database and its own
// Neon Auth, so tests never touch production data or production sign-in.
//
// The branch is schema-only. A full branch would copy production's users and Neon Auth signing keys,
// and tokens issued on it would then be accepted by the production API (BGL-21)
import { $ } from "bun";
import pg from "pg";
import * as z from "zod";

// Not a secret: it's part of the Neon console URL. NEON_PROJECT_ID overrides it
const DEFAULT_PROJECT_ID = "winter-paper-89291299";
const PARENT_BRANCH = "production";
const DATABASE = "neondb";
const ROLE = "neondb_owner";
// Neon deletes the branch after this even if the run never gets to clean up, e.g. a cancelled job
const BRANCH_LIFETIME_MS = 60 * 60 * 1000;

const API_DIR = new URL("../../api/", import.meta.url).pathname;

// Every test branch's name starts with this, and deleteTestBranch refuses any other branch
const TEST_BRANCH_PREFIX = "e2e-";

// neonctl falls back to the default branch, production, when --branch is empty. A branch ID that
// doesn't look like one must never reach it
const branchIdSchema = z.string().regex(/^br-[a-z0-9-]+$/, "Expected a Neon branch ID");
const createdBranchSchema = z.object({ branch: z.object({ id: branchIdSchema }) });
const branchSchema = z.object({ name: z.string(), default: z.boolean() });
const authSchema = z.object({ base_url: z.url(), jwks_url: z.url() });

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

// Schema-only branches copy production's tables but not the Drizzle migration log, so migrating them
// as they are tries to create every table again. Start from an empty app schema instead, which also
// checks that every migration applies from scratch. Neon Auth's own `neon_auth` schema is left alone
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
  const name = `${TEST_BRANCH_PREFIX}${runId}`;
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
      PARENT_BRANCH,
      "--schema-only",
      "--expires-at",
      expiresAt,
    ]),
  );

  try {
    // Schema-only branches start without Neon Auth. Its defaults (email and password, no email
    // verification, any localhost origin) are what the tests need
    const auth = authSchema.parse(
      await neonctl(["neon-auth", "enable", "--branch", id, "--database-name", DATABASE]),
    );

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

// Checks the branch really is a test branch before deleting it, since the API key can delete any branch
export async function deleteTestBranch(id: string) {
  const branch = branchSchema.parse(await neonctl(["branches", "get", branchIdSchema.parse(id)]));

  if (branch.default || !branch.name.startsWith(TEST_BRANCH_PREFIX)) {
    throw new Error(
      `Refusing to delete branch ${id} (${branch.name}): it isn't an E2E test branch`,
    );
  }

  await neonctl(["branches", "delete", id]);
}
