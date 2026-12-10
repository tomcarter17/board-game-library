import { createHash, randomBytes } from "node:crypto";

// 256 bits, so tokens can't be guessed. base64url keeps them safe to put in a URL path
export function generateInviteToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
