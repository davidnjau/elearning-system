import { createHash } from "node:crypto";

/// Lookup/audit hash, not a password hash — sha256 is the right tool here,
/// same convention as session/reset/link tokens elsewhere in the API.
export function hashPhone(phone: string): string {
  return createHash("sha256").update(phone).digest("hex");
}
