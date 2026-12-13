// Vercel's entry for the API. `bun run vercel-build` (see vercel.json) bundles src/app.ts and its
// dependencies into dist/app.js, then copies this file over src/app.ts, in Vercel's build checkout
// only. Vercel then deploys one self-contained file.
//
// Without the bundle, Vercel picks which node_modules files to upload by tracing imports, and it
// misses files that packages only provide for Node (`"node"` in their exports). Bun on Vercel loads
// exactly those, so the API failed to start (BGL-25). Better Auth's packages have several.
//
// Vercel's Hono preset only accepts an entry that imports hono, hence the type import
import type { Hono } from "hono";

// @ts-expect-error The bundle has no type declarations
import app from "../dist/app.js";

export default app as Hono;
