// Fails the Vercel build if dist/app.js still imports a package rather than bundling it. On
// Vercel the bundle runs without node_modules, so Bun would try to install the package at runtime,
// which fails on Vercel's read-only file system and kills the process (BGL-25). Optional imports
// count too: Better Auth tries `import("@opentelemetry/api")` and carries on if it's missing, but
// Bun's install attempt exits before the error can be caught. Install such packages so they're
// bundled.
import { readFileSync } from "node:fs";
import { isBuiltin } from "node:module";

const bundle = readFileSync(new URL("../dist/app.js", import.meta.url), "utf8");

// Top-level imports and exports, dynamic imports and requires, with a literal module name
const NAME = String.raw`["']([@a-z][\w@./:-]*)["']`;
const IMPORTS = new RegExp(
  [
    String.raw`^(?:import|export)\b[^;]*?\bfrom\s*${NAME}`,
    String.raw`^import\s*${NAME}`,
    String.raw`\bimport\s*\(\s*${NAME}\s*\)`,
    String.raw`\brequire\s*\(\s*${NAME}\s*\)`,
  ].join("|"),
  "gm",
);

const packages = new Set<string>();
for (const match of bundle.matchAll(IMPORTS)) {
  const specifier = match.slice(1).find(Boolean)!;
  if (!isBuiltin(specifier) && !specifier.startsWith("bun:")) packages.add(specifier);
}

if (packages.size > 0) {
  console.error(
    `dist/app.js still imports these packages, which won't exist on Vercel:\n` +
      [...packages].map((name) => `  ${name}`).join("\n") +
      `\nInstall them in apps/api so bun build bundles them (see vercel/check-bundle.ts).`,
  );
  process.exit(1);
}

console.log("dist/app.js imports only built-in modules");
