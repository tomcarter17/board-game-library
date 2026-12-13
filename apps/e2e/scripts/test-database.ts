// Creates and drops the database an E2E run uses. Each run gets a fresh, empty database on a
// Postgres server, with every migration applied from scratch, so runs never see each other's data
// or the local dev database's. Users, sessions and signing keys are in it too, so the run signs up
// its own users.
//
// The server is E2E_POSTGRES_URL when set (CI's Postgres service container), otherwise the local
// Docker database from apps/api/.env (`make db-up`). The user must be allowed to create databases,
// which the Docker image's user is.
import { $ } from "bun";
import pg from "pg";

// Every run's database name starts with this, and dropTestDatabase refuses any other database
const DATABASE_PREFIX = "e2e_run_";

const API_DIR = new URL("../../api/", import.meta.url).pathname;

// Values from apps/api/.env, without overriding anything already in the environment
async function readApiEnv(): Promise<Record<string, string>> {
  const file = Bun.file(`${API_DIR}.env`);
  if (!(await file.exists())) return {};

  const env: Record<string, string> = {};
  for (const line of (await file.text()).split("\n")) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match) env[match[1]!] = match[2]!.replace(/^(["'])(.*)\1$/, "$2");
  }
  return env;
}

// A connection URL for the Postgres server, pointing at its default `postgres` database
async function serverUrl(): Promise<URL> {
  if (process.env.E2E_POSTGRES_URL) return new URL(process.env.E2E_POSTGRES_URL);

  const env = { ...(await readApiEnv()), ...process.env };
  const { POSTGRES_HOST, POSTGRES_PORT, POSTGRES_USER, POSTGRES_PASSWORD } = env;
  if (!POSTGRES_HOST || !POSTGRES_USER) {
    throw new Error(
      "No Postgres server for the tests. Set E2E_POSTGRES_URL, or set up apps/api/.env and run `make db-up`.",
    );
  }

  const url = new URL("postgres://localhost/postgres");
  url.hostname = POSTGRES_HOST;
  url.port = POSTGRES_PORT ?? "5432";
  url.username = encodeURIComponent(POSTGRES_USER);
  url.password = encodeURIComponent(POSTGRES_PASSWORD ?? "");
  return url;
}

function withDatabase(server: URL, database: string): URL {
  const url = new URL(server);
  url.pathname = `/${database}`;
  return url;
}

// Runs one statement against the server's default database
async function admin(server: URL, statement: string) {
  const client = new pg.Client({ connectionString: withDatabase(server, "postgres").href });
  await client.connect();
  try {
    await client.query(statement);
  } finally {
    await client.end();
  }
}

async function migrate(databaseUrl: URL) {
  const result = await $`bun run db:migrate`
    .cwd(API_DIR)
    .env({
      ...process.env,
      POSTGRES_HOST: databaseUrl.hostname,
      POSTGRES_PORT: databaseUrl.port || "5432",
      POSTGRES_DB: databaseUrl.pathname.slice(1),
      POSTGRES_USER: decodeURIComponent(databaseUrl.username),
      POSTGRES_PASSWORD: decodeURIComponent(databaseUrl.password),
      POSTGRES_SSL: String(databaseUrl.searchParams.get("sslmode") !== "disable"),
    })
    .quiet()
    .nothrow();

  if (result.exitCode !== 0) {
    throw new Error(`Migrations failed:\n${result.stdout.toString()}${result.stderr.toString()}`);
  }
}

export interface TestDatabase {
  name: string;
  // For E2E_DATABASE_URL. `sslmode=disable` tells the Playwright config to connect without TLS
  url: string;
}

export async function createTestDatabase(runId: string): Promise<TestDatabase> {
  const server = await serverUrl();
  // Database names can't be parameters, so only ever use characters that need no quoting
  const name = `${DATABASE_PREFIX}${runId}`.toLowerCase().replace(/[^a-z0-9_]/g, "_");

  await admin(server, `CREATE DATABASE "${name}"`);

  const url = withDatabase(server, name);
  // Neither CI's service container nor the Docker image supports TLS
  url.searchParams.set("sslmode", "disable");

  try {
    await migrate(url);
  } catch (error) {
    await dropTestDatabase(name);
    throw error;
  }

  return { name, url: url.href };
}

export async function dropTestDatabase(name: string) {
  if (!name.startsWith(DATABASE_PREFIX) || !/^[a-z0-9_]+$/.test(name)) {
    throw new Error(`Refusing to drop database ${name}: it isn't an E2E run's database`);
  }

  // FORCE disconnects the API and web servers if they're somehow still connected
  await admin(await serverUrl(), `DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
}
