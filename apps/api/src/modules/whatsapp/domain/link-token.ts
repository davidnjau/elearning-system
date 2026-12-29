import { createHash, randomBytes } from "node:crypto";

export const LINK_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

/// Short-lived, short-format (easy to type/paste into a WhatsApp message)
/// link code — 8 hex chars is plenty of entropy for a 15-minute window with
/// a single-use constraint, same reasoning as a one-time login code.
export function generateLinkToken(): string {
  return randomBytes(4).toString("hex");
}

export function hashLinkToken(token: string): string {
  return createHash("sha256").update(token.trim().toLowerCase()).digest("hex");
}

export interface LinkTokenRecord {
  expiresAt: Date;
  consumedAt: Date | null;
}

export type LinkTokenValidation = { ok: true } | { ok: false; reason: "expired" | "used" };

export function validateLinkToken(record: LinkTokenRecord, now: Date): LinkTokenValidation {
  if (record.consumedAt) return { ok: false, reason: "used" };
  if (record.expiresAt < now) return { ok: false, reason: "expired" };
  return { ok: true };
}
