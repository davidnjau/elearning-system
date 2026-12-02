import { createHash, randomBytes } from "node:crypto";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/// The raw token is what the client holds (forwarded as a Bearer header) —
/// it is never written to the database, only its hash (hashToken below).
export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

/// Lookup-key hash, not a password hash — sha256 is the right tool here
/// (fast, deterministic) since the token itself is already high-entropy.
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
