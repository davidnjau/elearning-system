/// Thin HTTP wrapper around the self-hosted WAHA gateway — trimmed to what
/// CENTOP's text-only v1 flows need (no groups/status/media, unlike the
/// dressnation reference this was modeled on). This is the ONLY file in the
/// whole app that may call WAHA's send* endpoints — every other module goes
/// through outbound.processor.ts's WhatsAppSend queue.
export class WahaError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "WahaError";
  }
}

type Json = Record<string, unknown>;

class WahaClient {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    private readonly session: string,
  ) {}

  private async request<T>(method: string, path: string, body?: Json): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "X-Api-Key": this.apiKey,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new WahaError(
        res.status,
        `WAHA ${method} ${path} -> ${String(res.status)}: ${text.slice(0, 500)}`,
      );
    }
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as T;
  }

  async getSession(name = this.session): Promise<{ status: string } | null> {
    try {
      return await this.request("GET", `/api/sessions/${name}`);
    } catch (err) {
      if (err instanceof WahaError && err.status === 404) return null;
      throw err;
    }
  }

  createSession(name: string, config: Json): Promise<unknown> {
    return this.request("POST", "/api/sessions", { name, start: true, config });
  }

  startSession(name = this.session): Promise<unknown> {
    return this.request("POST", `/api/sessions/${name}/start`);
  }

  sendText(chatId: string, text: string): Promise<Json> {
    return this.request<Json>("POST", "/api/sendText", { session: this.session, chatId, text });
  }

  startTyping(chatId: string): Promise<unknown> {
    return this.request("POST", "/api/startTyping", { session: this.session, chatId });
  }

  stopTyping(chatId: string): Promise<unknown> {
    return this.request("POST", "/api/stopTyping", { session: this.session, chatId });
  }
}

// Message id shape varies by engine: plain string or { id, _serialized }.
export function extractMessageId(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const id = (result as Json).id;
  if (typeof id === "string") return id;
  if (id && typeof id === "object") {
    const obj = id as Json;
    if (typeof obj._serialized === "string") return obj._serialized;
    if (typeof obj.id === "string") return obj.id;
  }
  return null;
}

export const waha = new WahaClient(
  process.env.WAHA_URL ?? "http://localhost:3400",
  process.env.WAHA_API_KEY ?? "",
  process.env.WAHA_SESSION ?? "default",
);
