import { Injectable } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { CatalogService } from "../../catalog/services/catalog.service.js";
import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import { ProgressService } from "../../learning/services/progress.service.js";
import { detectIntent } from "../domain/intent.js";
import { chatIdToPhone, normalizePhone } from "../domain/phone.js";
import { WhatsAppSessionRepository } from "../repositories/whatsapp-session.repository.js";

import { AccountLinkService } from "./account-link.service.js";
import { WhatsAppSendService } from "./whatsapp-send.service.js";

const BROWSE_LIMIT = 8;

interface BrowseContext {
  courseSlugsByNumber: Record<string, string>;
}

export interface InboundWhatsAppMessage {
  chatId: string;
  body: string;
}

/// The per-message handler — mirrors the reference bot's handleInboundDm
/// shape: unlinked phone -> link-account instructions (or token
/// confirmation); otherwise classify intent and dispatch. Never calls the
/// WAHA client directly — every reply goes through WhatsAppSendService.
@Injectable()
export class ConversationService {
  constructor(
    private readonly userAuthRepository: UserAuthRepository,
    private readonly sessionRepository: WhatsAppSessionRepository,
    private readonly accountLinkService: AccountLinkService,
    private readonly catalogService: CatalogService,
    private readonly enrollmentService: EnrollmentService,
    private readonly progressService: ProgressService,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async handleInbound(msg: InboundWhatsAppMessage): Promise<void> {
    const phone = normalizePhone(chatIdToPhone(msg.chatId));
    if (!phone) return;

    const user = await this.userAuthRepository.findByPhone(phone);
    if (!user) {
      await this.handleUnlinked(msg.chatId, phone, msg.body);
      return;
    }

    const intent = detectIntent(msg.body);

    if (intent.kind === "optout") {
      await this.userAuthRepository.setWhatsAppOptIn(user.id, false);
      await this.reply(
        msg.chatId,
        "You've been unsubscribed from reminders and offers. Reply START to subscribe again.",
      );
      return;
    }
    if (intent.kind === "optin") {
      await this.userAuthRepository.setWhatsAppOptIn(user.id, true);
      await this.reply(msg.chatId, "You're subscribed again. Reply STOP any time to unsubscribe.");
      return;
    }
    if (intent.kind === "menu") {
      await this.reply(msg.chatId, this.menuText());
      return;
    }

    if (intent.kind === "browse") {
      await this.sendCourseList(msg.chatId);
      return;
    }
    if (intent.kind === "progress") {
      await this.sendProgress(msg.chatId, user.id);
      return;
    }
    if (intent.kind === "enrol") {
      await this.handleEnrol(msg.chatId, user.id, intent.courseRef);
      return;
    }

    await this.reply(msg.chatId, this.menuText());
  }

  private async handleUnlinked(chatId: string, phone: string, body: string): Promise<void> {
    const trimmed = body.trim();
    // A pending link token looks like 8 hex chars — try consuming it before
    // falling back to generic "link your account" instructions.
    if (/^[a-f0-9]{8}$/i.test(trimmed)) {
      try {
        await this.accountLinkService.consumeLinkToken(trimmed, phone);
        await this.reply(
          chatId,
          'Your WhatsApp is now linked to your CENTOP Academy account! Reply "courses" to browse, ' +
            '"progress" to see how you\'re doing, or "menu" any time.',
        );
        return;
      } catch (err) {
        await this.reply(chatId, (err as Error).message);
        return;
      }
    }

    await this.reply(
      chatId,
      "Hi! I don't recognize this number yet. Sign in at the CENTOP Academy website, go to your " +
        'Account page, and tap "Link WhatsApp" — it\'ll send you a short code to paste back here.',
    );
  }

  private async sendCourseList(chatId: string): Promise<void> {
    const result = await this.catalogService.list({ limit: BROWSE_LIMIT });
    if (result.items.length === 0) {
      await this.reply(chatId, "No courses are available right now — check back soon!");
      return;
    }

    const courseSlugsByNumber: BrowseContext["courseSlugsByNumber"] = {};
    const lines = result.items.map((course, index) => {
      const number = index + 1;
      courseSlugsByNumber[String(number)] = course.slug;
      const price = course.isFree
        ? "Free"
        : `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`;
      return `${String(number)}. ${course.title} — ${price}`;
    });

    await this.sessionRepository.upsert(chatId, {
      flow: "browse",
      state: null,
      context: { courseSlugsByNumber },
    });

    await this.reply(
      chatId,
      `Here's what's available:\n\n${lines.join("\n")}\n\nReply with a number to enrol (e.g. "1"), or "progress" to see your courses.`,
    );
  }

  private async sendProgress(chatId: string, userId: string): Promise<void> {
    const dashboard = await this.progressService.getDashboard(userId);
    if (dashboard.enrollments.length === 0) {
      await this.reply(
        chatId,
        "You're not enrolled in anything yet. Reply \"courses\" to browse what's available.",
      );
      return;
    }

    const lines = dashboard.enrollments.map(
      (e) => `• ${e.courseTitle} — ${String(e.percentComplete)}% complete`,
    );
    await this.reply(chatId, `Your progress:\n\n${lines.join("\n")}`);
  }

  private async handleEnrol(chatId: string, userId: string, courseRef: string): Promise<void> {
    const slug = await this.resolveCourseRef(chatId, courseRef);
    if (!slug) {
      await this.reply(
        chatId,
        'I\'m not sure which course you mean. Reply "courses" to see the list, then reply with a number.',
      );
      return;
    }

    try {
      const result = await this.enrollmentService.enroll(userId, slug);
      await this.reply(
        chatId,
        result.alreadyEnrolled
          ? "You're already enrolled in that course! Reply \"progress\" to see how you're doing."
          : "You're enrolled! Reply \"progress\" any time to check how you're doing.",
      );
    } catch {
      await this.reply(
        chatId,
        "I couldn't find that course. Reply \"courses\" to see what's available.",
      );
    }
  }

  private async resolveCourseRef(chatId: string, courseRef: string): Promise<string | null> {
    if (!/^\d+$/.test(courseRef)) return courseRef || null; // treat as a literal slug

    const session = await this.sessionRepository.findByPhone(chatId);
    const context = session?.context as BrowseContext | undefined;
    return context?.courseSlugsByNumber[courseRef] ?? null;
  }

  private menuText(): string {
    return (
      "Here's what I can help with:\n" +
      '• "courses" — browse what\'s available\n' +
      '• "progress" — see how you\'re doing\n' +
      '• "enrol N" — enrol in course number N\n' +
      "• STOP / START — unsubscribe or resubscribe to reminders"
    );
  }

  private reply(chatId: string, text: string): Promise<string> {
    return this.sendService.enqueue({
      chatPhone: chatId,
      module: "conversation",
      kind: "bot_reply",
      payload: { type: "text", text },
    });
  }
}
