import { lt } from "drizzle-orm";

import type { DrizzleDb } from "../db/db";
import { sessions } from "./models";

// Better Auth deletes an expired session only when its cookie is presented again, so the IP address
// and user agent of one nobody returns to would stay until the account is deleted. The privacy
// policy says how long we keep them: change it if this changes.
// Never throws, because it runs as part of signing in, which must work even if this doesn't. The
// next sign-in tries again
export async function deleteExpiredSessions(db: DrizzleDb) {
  try {
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  } catch (error) {
    console.error("Couldn't delete expired sessions", error);
  }
}
