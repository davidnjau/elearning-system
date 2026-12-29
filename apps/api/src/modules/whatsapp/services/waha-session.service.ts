import { Injectable } from "@nestjs/common";

/// Read-only session/QR admin operations against WAHA — distinct from
/// WhatsAppSendService's durable queue (sending messages), which is the only
/// path allowed to reach WAHA for actual message traffic. This talks to WAHA
/// directly because it's an admin operational concern (checking link status,
/// fetching the QR to scan), not application message-sending.
const WAHA_URL = process.env.WAHA_URL ?? "http://localhost:3400";
const WAHA_API_KEY = process.env.WAHA_API_KEY ?? "";
const WAHA_SESSION = process.env.WAHA_SESSION ?? "default";

@Injectable()
export class WahaSessionService {
  async getStatus(): Promise<string> {
    const res = await fetch(`${WAHA_URL}/api/sessions/${WAHA_SESSION}`, {
      headers: { "X-Api-Key": WAHA_API_KEY },
    });
    if (!res.ok) return "UNKNOWN";
    const body = (await res.json()) as { status?: string };
    return body.status ?? "UNKNOWN";
  }

  async getQrDataUrl(): Promise<string | null> {
    const res = await fetch(`${WAHA_URL}/api/${WAHA_SESSION}/auth/qr`, {
      headers: { "X-Api-Key": WAHA_API_KEY },
    });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    return `data:image/png;base64,${buffer.toString("base64")}`;
  }

  /// Deletes and recreates the session from scratch — needed (rather than
  /// just restarting) because the engine (WEBJS/NOWEB/GOWS) is fixed at
  /// session-creation time; an existing session can't switch engines, so a
  /// stuck/FAILED session created before a WHATSAPP_DEFAULT_ENGINE change
  /// would otherwise keep using its original engine forever. Webhook config
  /// mirrors apps/worker/src/whatsapp/bootstrap.ts — duplicated rather than
  /// shared since api and worker are separate apps.
  async restartSession(): Promise<string> {
    await fetch(`${WAHA_URL}/api/sessions/${WAHA_SESSION}`, {
      method: "DELETE",
      headers: { "X-Api-Key": WAHA_API_KEY },
    }).catch(() => undefined);

    await fetch(`${WAHA_URL}/api/sessions`, {
      method: "POST",
      headers: { "X-Api-Key": WAHA_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        name: WAHA_SESSION,
        start: true,
        config: {
          webhooks: [
            {
              url: process.env.WAHA_WEBHOOK_URL ?? "http://api:3001/api/v1/webhooks/whatsapp",
              events: ["message.any", "message.ack", "session.status"],
              hmac: { key: process.env.WAHA_WEBHOOK_SECRET ?? "" },
            },
          ],
        },
      }),
    });

    return this.getStatus();
  }
}
