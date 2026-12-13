import { eq, sql } from "drizzle-orm";

import type { DrizzleDb } from "../db/db.js";
import { profiles } from "./models.js";
import type { CreateProfileResult, ProfileRow } from "./types.js";

export interface ProfileRepository {
  getProfile(userId: string): Promise<ProfileRow | undefined>;
  isUsernameAvailable(username: string): Promise<boolean>;
  createProfile(userId: string, username: string): Promise<CreateProfileResult>;
}

const UNIQUE_VIOLATION = "23505";

// Drizzle wraps driver errors in DrizzleQueryError, with the pg error as its cause
function uniqueViolationConstraint(error: unknown): string | undefined {
  for (let current = error; current instanceof Error; current = current.cause) {
    const { code, constraint } = current as { code?: string; constraint?: string };

    if (code === UNIQUE_VIOLATION) {
      return constraint;
    }
  }

  return undefined;
}

export class DrizzleProfileRepository implements ProfileRepository {
  private readonly db: DrizzleDb;

  constructor(db: DrizzleDb) {
    this.db = db;
  }

  async getProfile(userId: string) {
    return await this.db.query.profiles.findFirst({ where: eq(profiles.userId, userId) });
  }

  async isUsernameAvailable(username: string) {
    const existing = await this.db.query.profiles.findFirst({
      columns: { userId: true },
      where: eq(sql`lower(${profiles.username})`, username.toLowerCase()),
    });

    return existing === undefined;
  }

  // Relies on the database's unique constraints rather than checking first, so two people
  // claiming the same username at once can't both succeed
  async createProfile(userId: string, username: string): Promise<CreateProfileResult> {
    try {
      const [profile] = await this.db.insert(profiles).values({ userId, username }).returning();

      if (!profile) {
        throw new Error("Insert returned no rows");
      }

      return { status: "created", profile };
    } catch (error) {
      const constraint = uniqueViolationConstraint(error);

      if (constraint === "profiles_username_lower_idx") {
        return { status: "username-taken" };
      }

      if (constraint === "profiles_pkey") {
        return { status: "profile-exists" };
      }

      throw error;
    }
  }
}
