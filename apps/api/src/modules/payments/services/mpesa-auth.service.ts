import { Injectable, Logger } from "@nestjs/common";

const MPESA_BASE_URL = process.env.MPESA_BASE_URL ?? "https://api.safaricom.co.ke";
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY ?? "";
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET ?? "";

// Daraja access tokens are valid ~3600s — refreshed a minute early so a
// request never races a token that expires mid-flight.
const TOKEN_SAFETY_MARGIN_MS = 60_000;

interface CachedToken {
  token: string;
  expiresAt: number;
}

/// OAuth token fetch/cache for the Daraja API — the one place
/// MPESA_CONSUMER_KEY/SECRET are read. Shared by both the STK and C2B
/// services; Daraja issues the same bearer token regardless of which
/// downstream endpoint it's used against.
@Injectable()
export class MpesaAuthService {
  private readonly logger = new Logger(MpesaAuthService.name);
  private cached: CachedToken | null = null;

  async getAccessToken(): Promise<string> {
    if (this.cached && this.cached.expiresAt > Date.now()) return this.cached.token;

    const basic = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString("base64");
    const response = await fetch(
      `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: { Authorization: `Basic ${basic}` },
      },
    );
    const body = (await response.json().catch(() => ({}))) as {
      access_token?: string;
      expires_in?: string;
    };
    if (!response.ok || !body.access_token) {
      this.logger.error(`M-Pesa OAuth token request failed: HTTP ${String(response.status)}`);
      throw new Error("Could not authenticate with M-Pesa");
    }

    const expiresInMs = (Number(body.expires_in) || 3600) * 1000;
    this.cached = {
      token: body.access_token,
      expiresAt: Date.now() + expiresInMs - TOKEN_SAFETY_MARGIN_MS,
    };
    return this.cached.token;
  }
}

export { MPESA_BASE_URL };
