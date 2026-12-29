import { Controller, Headers, HttpCode, Post, Req, UnauthorizedException } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import type { FastifyRequest } from "fastify";

import { normalizePhone } from "../domain/phone.js";
import { verifyWebhookHmac } from "../domain/webhook-hmac.js";
import { WhatsAppMessageRepository } from "../repositories/whatsapp-message.repository.js";
import { WhatsAppWebhookEventRepository } from "../repositories/whatsapp-webhook-event.repository.js";
import { ConversationService } from "../services/conversation.service.js";

/// Set by @nestjs/platform-fastify when NestFactory.create() is given
/// `{ rawBody: true }` (see main.ts) — not part of fastify's own types.
type FastifyRequestWithRawBody = FastifyRequest & { rawBody?: Buffer };

interface WahaMessagePayload {
  id?: string;
  from?: string | null;
  fromMe?: boolean | null;
  body?: string | null;
  hasMedia?: boolean | null;
  /// Present when WhatsApp routed this message through its privacy-
  /// preserving "LID" addressing — `from` looks like "123456@lid" instead
  /// of a phone-based JID, and the sender's real number shows up here as
  /// e.g. "254716060198@s.whatsapp.net" (not always present, depends on
  /// whether WAHA/Baileys has resolved the LID<->phone mapping yet).
  _data?: { key?: { remoteJidAlt?: string | null } };
}

interface WahaAckPayload {
  id?: string | { id?: string; _serialized?: string };
  ackName?: string;
}

interface WahaEvent {
  id?: string;
  event: string;
  payload?: unknown;
}

const ACK_BY_NAME: Record<string, string> = {
  SERVER: "sent",
  DEVICE: "delivered",
  READ: "read",
  PLAYED: "read",
};

const WEBHOOK_SECRET = process.env.WAHA_WEBHOOK_SECRET ?? "";

/// Public by design — WAHA calls this directly (no session/role to check);
/// authenticity comes from the HMAC signature, not a guard. Dedupes by
/// event/message id before processing, same idiom as the admin module's
/// other public-by-token controllers.
@ApiExcludeController()
@Controller("webhooks/whatsapp")
export class WhatsAppWebhookController {
  constructor(
    private readonly webhookEventRepository: WhatsAppWebhookEventRepository,
    private readonly messageRepository: WhatsAppMessageRepository,
    private readonly conversationService: ConversationService,
  ) {}

  @Post()
  @HttpCode(200)
  async handle(
    @Req() req: FastifyRequestWithRawBody,
    @Headers("x-webhook-hmac") hmacHeader: string | undefined,
  ): Promise<{ ok: true }> {
    const raw = req.rawBody;
    if (!raw || !verifyWebhookHmac(raw, hmacHeader, WEBHOOK_SECRET)) {
      throw new UnauthorizedException("invalid signature");
    }

    const evt = req.body as WahaEvent;
    const eventKey = this.dedupeKey(evt, raw);
    const inserted = await this.webhookEventRepository.createIfNew(
      eventKey,
      evt.event,
      evt.payload,
    );
    if (!inserted) return { ok: true };

    try {
      if (evt.event === "message.any") {
        await this.handleMessageAny(evt.payload);
      } else if (evt.event === "message.ack") {
        await this.handleAck(evt.payload);
      }
      await this.webhookEventRepository.markProcessed(inserted.id);
    } catch (err) {
      await this.webhookEventRepository.markError(inserted.id, (err as Error).message);
    }

    return { ok: true };
  }

  private async handleMessageAny(payload: unknown): Promise<void> {
    const msg = payload as WahaMessagePayload | undefined;
    if (!msg?.from || msg.fromMe) return;
    if (msg.id) {
      await this.messageRepository.logInbound({
        waMessageId: msg.id,
        chatPhone: msg.from,
        type: msg.hasMedia ? "media" : "text",
        body: msg.body ?? null,
      });
    }
    const phoneOverride = msg.from.endsWith("@lid")
      ? (normalizePhone(msg._data?.key?.remoteJidAlt ?? "") ?? undefined)
      : undefined;
    await this.conversationService.handleInbound({
      chatId: msg.from,
      body: msg.body ?? "",
      phoneOverride,
    });
  }

  private async handleAck(payload: unknown): Promise<void> {
    const ack = payload as WahaAckPayload | undefined;
    if (!ack) return;
    const waMessageId =
      typeof ack.id === "string" ? ack.id : (ack.id?._serialized ?? ack.id?.id ?? null);
    if (!waMessageId) return;
    const status = ack.ackName ? ACK_BY_NAME[ack.ackName] : undefined;
    if (!status) return;
    await this.messageRepository.updateAck(waMessageId, status);
  }

  private dedupeKey(evt: WahaEvent, raw: Buffer): string {
    const payloadId = (evt.payload as { id?: unknown } | undefined)?.id;
    if (evt.event === "message.any" && typeof payloadId === "string") return `msg:${payloadId}`;
    if (evt.id) return `evt:${evt.id}`;
    return `raw:${Buffer.from(raw).toString("base64").slice(0, 64)}`;
  }
}
