import { Injectable } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { PasswordResetService } from "../../auth/services/password-reset.service.js";
import { CatalogService } from "../../catalog/services/catalog.service.js";
import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import { ProgressService } from "../../learning/services/progress.service.js";
import { detectIntent } from "../domain/intent.js";
import { chatIdToPhone, normalizePhone } from "../domain/phone.js";
import { WhatsAppSessionRepository } from "../repositories/whatsapp-session.repository.js";

import { AccountLinkService } from "./account-link.service.js";
import { WhatsAppSendService } from "./whatsapp-send.service.js";

const BROWSE_LIMIT = 8;
const REGISTER_INTENT = /\b(register|sign\s*up|create (an )?account|new account|join centop)\b/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CANCEL_RE = /^\s*cancel\s*$/i;

interface BrowseContext {
  courseSlugsByNumber: Record<string, string>;
}

interface RegisterContext {
  name?: string;
}

export interface InboundWhatsAppMessage {
  chatId: string;
  body: string;
  /// The sender's real phone-based JID, when WhatsApp routed this message
  /// through its privacy-preserving "LID" addressing (chatId looks like
  /// "123456@lid" instead of a phone number) — resolved by the webhook
  /// controller from the payload's _data.key.remoteJidAlt. Still reply to
  /// chatId as-is; this only affects which User we look the sender up as.
  phoneOverride?: string;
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
    private readonly passwordResetService: PasswordResetService,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async handleInbound(msg: InboundWhatsAppMessage): Promise<void> {
    const phone = normalizePhone(msg.phoneOverride ?? chatIdToPhone(msg.chatId));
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

    const session = await this.sessionRepository.findByPhone(chatId);
    if (session?.flow === "register") {
      await this.continueRegistration(chatId, phone, session.state, body);
      return;
    }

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

    if (REGISTER_INTENT.test(trimmed)) {
      await this.sessionRepository.upsert(chatId, {
        flow: "register",
        state: "awaiting_name",
        context: {},
      });
      await this.reply(chatId, "Let's get you set up with CENTOP Academy! What's your full name?");
      return;
    }

    await this.reply(
      chatId,
      "Hi! I don't recognize this number yet. Sign in at the CENTOP Academy website, go to your " +
        'Account page, and tap "Link WhatsApp" — it\'ll send you a short code to paste back here. ' +
        'Don\'t have an account? Reply "register" to create one right here.',
    );
  }

  private async continueRegistration(
    chatId: string,
    phone: string,
    state: string | null,
    body: string,
  ): Promise<void> {
    const trimmed = body.trim();
    if (CANCEL_RE.test(trimmed)) {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, 'Registration cancelled. Reply "register" any time to start over.');
      return;
    }

    if (state === "awaiting_name") {
      if (trimmed.length < 2) {
        await this.reply(chatId, "That name looks too short — what's your full name?");
        return;
      }
      await this.sessionRepository.upsert(chatId, {
        flow: "register",
        state: "awaiting_email",
        context: { name: trimmed } satisfies RegisterContext,
      });
      await this.reply(
        chatId,
        `Thanks, ${trimmed.split(" ")[0] ?? trimmed}! What's your email address?`,
      );
      return;
    }

    if (state === "awaiting_email") {
      if (!EMAIL_RE.test(trimmed)) {
        await this.reply(
          chatId,
          "That doesn't look like a valid email — what's your email address?",
        );
        return;
      }
      const existing = await this.userAuthRepository.findByEmail(trimmed);
      if (existing) {
        await this.reply(
          chatId,
          "That email's already registered — sign in on the website instead, or reply with a " +
            'different email to keep creating a new account ("cancel" to stop).',
        );
        return;
      }

      const session = await this.sessionRepository.findByPhone(chatId);
      const context = session?.context as RegisterContext | undefined;
      const name = context?.name;
      if (!name) {
        // Session context was lost somehow — restart cleanly rather than
        // creating an account with no name.
        await this.sessionRepository.clear(chatId);
        await this.reply(chatId, 'Something went wrong — reply "register" to start over.');
        return;
      }

      const user = await this.userAuthRepository.createWithRole(
        name,
        trimmed,
        null,
        "LEARNER",
        phone,
      );
      const rawToken = await this.passwordResetService.issueTokenForUser(user.id);
      const link = `${process.env.APP_URL ?? ""}/reset-password?token=${rawToken}`;
      await this.sessionRepository.clear(chatId);
      await this.reply(
        chatId,
        `Welcome to CENTOP Academy, ${name.split(" ")[0] ?? name}! Tap this link to set your password ` +
          `and finish creating your account (valid for 1 hour):\n${link}\n\n` +
          'Once that\'s done, come back here any time and reply "courses" to browse.',
      );
      return;
    }

    // Unknown state — shouldn't happen, but fail safe by restarting.
    await this.sessionRepository.clear(chatId);
    await this.reply(chatId, 'Something went wrong — reply "register" to start over.');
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
      const result = await this.enrollmentService.enroll(userId, slug, "whatsapp");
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
