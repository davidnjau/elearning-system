import { logger } from "../logger.js";

import { waha } from "./waha-client.js";

const SESSION_NAME = process.env.WAHA_SESSION ?? "default";
const WEBHOOK_EVENTS = ["message.any", "message.ack", "session.status"];

/// Ensures the WAHA session exists (configured with our webhook + HMAC key
/// via WAHA's session-create API — not container env vars, WAHA has no
/// such env vars) and is starting — run once at worker boot. Linking the
/// actual phone (scanning the QR WAHA exposes once the session enters
/// SCAN_QR_CODE) is a one-time manual step, not automated.
export async function bootstrapWahaSession(): Promise<void> {
  try {
    const existing = await waha.getSession(SESSION_NAME);
    if (!existing) {
      await waha.createSession(SESSION_NAME, {
        webhooks: [
          {
            url: process.env.WAHA_WEBHOOK_URL ?? "http://api:3001/api/v1/webhooks/whatsapp",
            events: WEBHOOK_EVENTS,
            hmac: { key: process.env.WAHA_WEBHOOK_SECRET ?? "" },
          },
        ],
      });
      logger.info({ session: SESSION_NAME }, "WAHA session created — scan the QR to link a phone");
      return;
    }
    if (existing.status !== "WORKING" && existing.status !== "STARTING") {
      await waha.startSession(SESSION_NAME);
    }
    logger.info({ session: SESSION_NAME, status: existing.status }, "WAHA session status");
  } catch (err) {
    logger.error({ err: (err as Error).message }, "could not reach WAHA — is the waha service up?");
  }
}
