import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

function hmacSha512(body: Buffer, key: string): string {
  return createHmac("sha512", key).update(body).digest("hex");
}

/// Verifies WAHA's `X-Webhook-Hmac` header against the raw request body —
/// must run on the exact bytes WAHA signed, before any JSON.parse.
export function verifyWebhookHmac(raw: Buffer, header: unknown, key: string): boolean {
  if (typeof header !== "string" || header.length === 0) return false;
  return safeEqual(hmacSha512(raw, key), header.toLowerCase());
}
