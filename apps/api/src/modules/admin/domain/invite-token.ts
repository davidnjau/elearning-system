import { createHash, randomBytes } from "node:crypto";

export const INVITE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

/// Same shape as auth's session-token.ts: the raw token is what goes in the
/// accept-invite link; only its hash is ever written to the database.
export function generateInviteToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
