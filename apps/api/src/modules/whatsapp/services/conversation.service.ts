import type { LessonType, WhatsAppSession } from "@centop/db";
import { Injectable } from "@nestjs/common";

import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { PasswordResetService } from "../../auth/services/password-reset.service.js";
import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { CatalogService } from "../../catalog/services/catalog.service.js";
import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import type { NextLessonResult } from "../../learning/services/progress.service.js";
import { ProgressService } from "../../learning/services/progress.service.js";
import { QuizService } from "../../learning/services/quiz.service.js";
import { PaymentClaimService } from "../../payments/services/payment-claim.service.js";
import { detectIntent } from "../domain/intent.js";
import { chatIdToPhone, normalizePhone } from "../domain/phone.js";
import { WhatsAppSessionRepository } from "../repositories/whatsapp-session.repository.js";

import { AccountLinkService } from "./account-link.service.js";
import { WhatsAppSendService } from "./whatsapp-send.service.js";

const BROWSE_LIMIT = 8;
const REGISTER_INTENT = /\b(register|sign\s*up|create (an )?account|new account|join centop)\b/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CANCEL_RE = /^\s*cancel\s*$/i;
const EXIT_LEARN_RE = /^\s*(exit|stop learning|menu)\s*$/i;
const DONE_RE = /^\s*(done|complete|finished|next)\s*$/i;
const QUIZ_LETTERS = "ABCDEFGHIJ".split("");

interface BrowseContext {
  courseSlugsByNumber: Record<string, string>;
}

interface RegisterContext {
  name?: string;
}

interface LearnCourseContext {
  courseSlugsByNumber: Record<string, string>;
}

interface LearnLessonContext {
  courseSlug: string;
  lessonId: string;
}

interface QuizLetterOption {
  id: string;
  letter: string;
  text: string;
}

interface QuizFlowQuestion {
  id: string;
  type: "SINGLE" | "MULTI" | "TRUE_FALSE" | "SHORT_TEXT";
  prompt: string;
  points: number;
  options: QuizLetterOption[];
}

interface LearnQuizContext {
  courseSlug: string;
  attemptId: string;
  questions: QuizFlowQuestion[];
  index: number;
  answers: Record<string, string[]>;
}

interface PaymentFlowContext {
  courseSlug: string;
}

type LessonForDisplay = Extract<NextLessonResult, { status: "lesson" }>["lesson"];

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
    private readonly courseRepository: CourseRepository,
    private readonly enrollmentService: EnrollmentService,
    private readonly progressService: ProgressService,
    private readonly quizService: QuizService,
    private readonly paymentClaimService: PaymentClaimService,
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

    const session = await this.sessionRepository.findByPhone(msg.chatId);
    if (session?.flow === "learn") {
      await this.continueLearning(msg.chatId, user.id, session, msg.body);
      return;
    }
    if (session?.flow === "payment") {
      await this.continuePayment(msg.chatId, user.id, session, msg.body);
      return;
    }
    if (session?.flow === "menu" && (await this.tryMenuSelection(msg.chatId, user, msg.body))) {
      return;
    }

    const intent = detectIntent(msg.body);

    if (intent.kind === "optout") {
      await this.userAuthRepository.setWhatsAppOptIn(user.id, false);
      await this.reply(
        msg.chatId,
        "🔕 You've been unsubscribed from reminders and offers. Reply START to subscribe again.",
      );
      return;
    }
    if (intent.kind === "optin") {
      await this.userAuthRepository.setWhatsAppOptIn(user.id, true);
      await this.reply(
        msg.chatId,
        "🔔 You're subscribed again. Reply STOP any time to unsubscribe.",
      );
      return;
    }
    if (intent.kind === "menu") {
      await this.sendMenu(msg.chatId);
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
    if (intent.kind === "learn") {
      await this.startLearning(msg.chatId, user.id);
      return;
    }
    if (intent.kind === "enrol") {
      await this.handleEnrol(msg.chatId, user.id, intent.courseRef);
      return;
    }

    await this.sendMenu(msg.chatId);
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
          '✅ Your WhatsApp is now linked to your CENTOP Academy account! Reply "courses" to browse, ' +
            '"progress" to see how you\'re doing, or "menu" any time.',
        );
        return;
      } catch (err) {
        await this.reply(chatId, `❌ ${(err as Error).message}`);
        return;
      }
    }

    if (REGISTER_INTENT.test(trimmed)) {
      await this.sessionRepository.upsert(chatId, {
        flow: "register",
        state: "awaiting_name",
        context: {},
      });
      await this.reply(
        chatId,
        "👋 Let's get you set up with CENTOP Academy! What's your full name?",
      );
      return;
    }

    await this.reply(
      chatId,
      "👋 Hi! I don't recognize this number yet. Sign in at the CENTOP Academy website, go to your " +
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
        `👍 Thanks, ${trimmed.split(" ")[0] ?? trimmed}! What's your email address?`,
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
        `🎉 Welcome to CENTOP Academy, ${name.split(" ")[0] ?? name}! Tap this link to set your ` +
          `password and finish creating your account (valid for 1 hour):\n${link}\n\n` +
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
      await this.reply(chatId, "📭 No courses are available right now — check back soon!");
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
      `📚 Here's what's available:\n\n${lines.join("\n")}\n\nReply with a number to enrol (e.g. "1"), or "progress" to see your courses.`,
    );
  }

  private async sendProgress(chatId: string, userId: string): Promise<void> {
    const dashboard = await this.progressService.getDashboard(userId);
    if (dashboard.enrollments.length === 0) {
      await this.reply(
        chatId,
        "📭 You're not enrolled in anything yet. Reply \"courses\" to browse what's available.",
      );
      return;
    }

    const lines = dashboard.enrollments.map((e) => {
      const emoji = e.percentComplete === 100 ? "✅" : "📘";
      return `${emoji} ${e.courseTitle} — ${String(e.percentComplete)}% complete`;
    });
    await this.reply(
      chatId,
      `📈 Your progress:\n\n${lines.join("\n")}\n\nReply "learn" to continue any of these.`,
    );
  }

  private async handleEnrol(chatId: string, userId: string, courseRef: string): Promise<void> {
    const slug = await this.resolveCourseRef(chatId, courseRef);
    if (!slug) {
      await this.reply(
        chatId,
        '🤔 I\'m not sure which course you mean. Reply "courses" to see the list, then reply with a number.',
      );
      return;
    }

    const course = await this.courseRepository.findPublishedBySlug(slug);
    if (!course) {
      await this.reply(
        chatId,
        "❌ I couldn't find that course. Reply \"courses\" to see what's available.",
      );
      return;
    }

    if (!course.isFree) {
      await this.startPaymentClaim(chatId, userId, slug);
      return;
    }

    try {
      const result = await this.enrollmentService.enroll(userId, slug, "whatsapp");
      await this.reply(
        chatId,
        result.alreadyEnrolled
          ? "✅ You're already enrolled in that course! Reply \"progress\" to see how you're doing."
          : '🎉 You\'re enrolled! Reply "learn" to start, or "progress" any time to check how you\'re doing.',
      );
    } catch {
      await this.reply(
        chatId,
        "❌ I couldn't find that course. Reply \"courses\" to see what's available.",
      );
    }
  }

  // ---- Manual M-Pesa payment via WhatsApp ---------------------------------

  private async startPaymentClaim(chatId: string, userId: string, slug: string): Promise<void> {
    let instructions;
    try {
      instructions = await this.paymentClaimService.getOrCreateClaim(userId, slug);
    } catch (err) {
      await this.reply(chatId, `❌ ${(err as Error).message}`);
      return;
    }

    await this.sessionRepository.upsert(chatId, {
      flow: "payment",
      state: "awaiting_reference",
      context: { courseSlug: slug } satisfies PaymentFlowContext,
    });
    await this.reply(chatId, this.renderPaymentInstructions(instructions));
  }

  private renderPaymentInstructions(instructions: {
    courseTitle: string;
    paybillNumber: string | null;
    accountNumber: string;
    amountKsh: number;
    mpesaReference: string | null;
  }): string {
    const header = `💰 *${instructions.courseTitle}* — KSh ${String(instructions.amountKsh)}`;
    const steps =
      `Go to M-Pesa > Lipa na M-Pesa > Pay Bill\n` +
      `Business number: ${instructions.paybillNumber ?? "Not set yet — contact support"}\n` +
      `Account number: ${instructions.accountNumber}\n` +
      `Amount: KSh ${String(instructions.amountKsh)}`;
    const footer = instructions.mpesaReference
      ? `\n\n✅ Reference on file: ${instructions.mpesaReference} (under review). Reply with a new reference to update it, or "cancel" to stop.`
      : '\n\nOnce you\'ve paid, reply with your M-Pesa reference (e.g. QFT1ABCD23), or "cancel" to stop.';
    return `${header}\n\n${steps}${footer}`;
  }

  private async continuePayment(
    chatId: string,
    userId: string,
    session: Pick<WhatsAppSession, "state" | "context">,
    body: string,
  ): Promise<void> {
    const trimmed = body.trim();
    if (CANCEL_RE.test(trimmed)) {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, '🚫 Payment cancelled. Reply "enrol" any time to try again.');
      return;
    }

    if (trimmed.length < 3) {
      await this.reply(
        chatId,
        '🤔 That doesn\'t look like a valid M-Pesa reference — reply with your reference code, or "cancel" to stop.',
      );
      return;
    }

    const context = session.context as unknown as PaymentFlowContext;
    try {
      await this.paymentClaimService.submitReference(userId, context.courseSlug, trimmed);
    } catch (err) {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, `❌ ${(err as Error).message}`);
      return;
    }

    await this.sessionRepository.clear(chatId);
    await this.reply(
      chatId,
      "✅ Got it! Your payment is under review — we'll message you here once it's approved.",
    );
  }

  private async resolveCourseRef(chatId: string, courseRef: string): Promise<string | null> {
    if (!/^\d+$/.test(courseRef)) return courseRef || null; // treat as a literal slug

    const session = await this.sessionRepository.findByPhone(chatId);
    const context = session?.context as BrowseContext | undefined;
    return context?.courseSlugsByNumber[courseRef] ?? null;
  }

  // ---- Learn via WhatsApp -------------------------------------------------

  private async startLearning(chatId: string, userId: string): Promise<void> {
    const dashboard = await this.progressService.getDashboard(userId);
    if (dashboard.enrollments.length === 0) {
      await this.reply(
        chatId,
        "📭 You're not enrolled in anything yet. Reply \"courses\" to browse what's available.",
      );
      return;
    }

    const courseSlugsByNumber: Record<string, string> = {};
    const lines = dashboard.enrollments.map((enrollment, index) => {
      const number = index + 1;
      courseSlugsByNumber[String(number)] = enrollment.courseSlug;
      const emoji = enrollment.percentComplete === 100 ? "✅" : "📘";
      return `${String(number)}. ${emoji} ${enrollment.courseTitle} — ${String(enrollment.percentComplete)}% complete`;
    });

    await this.sessionRepository.upsert(chatId, {
      flow: "learn",
      state: "choosing_course",
      context: { courseSlugsByNumber } satisfies LearnCourseContext,
    });
    await this.reply(
      chatId,
      `📚 Which course do you want to continue?\n\n${lines.join("\n")}\n\nReply with a number, or "exit" to stop.`,
    );
  }

  private async continueLearning(
    chatId: string,
    userId: string,
    session: Pick<WhatsAppSession, "state" | "context">,
    body: string,
  ): Promise<void> {
    const trimmed = body.trim();
    if (EXIT_LEARN_RE.test(trimmed)) {
      await this.sessionRepository.clear(chatId);
      await this.sendMenu(chatId);
      return;
    }

    if (session.state === "choosing_course") {
      const context = session.context as unknown as LearnCourseContext;
      const slug = context.courseSlugsByNumber[trimmed];
      if (!slug) {
        await this.reply(chatId, '🤔 Reply with one of the numbers above, or "exit" to stop.');
        return;
      }
      await this.presentNextLesson(chatId, userId, slug);
      return;
    }

    if (session.state === "viewing_lesson") {
      const context = session.context as unknown as LearnLessonContext;
      if (DONE_RE.test(trimmed)) {
        await this.progressService.completeLesson(userId, context.lessonId);
        await this.reply(chatId, "✅ Marked complete!");
        await this.presentNextLesson(chatId, userId, context.courseSlug);
        return;
      }
      await this.reply(
        chatId,
        '📖 Reply "done" when you\'ve finished this lesson, or "exit" to stop.',
      );
      return;
    }

    if (session.state === "quiz_question") {
      await this.handleQuizAnswer(
        chatId,
        userId,
        session.context as unknown as LearnQuizContext,
        trimmed,
      );
      return;
    }

    await this.sessionRepository.clear(chatId);
    await this.sendMenu(chatId);
  }

  private async presentNextLesson(
    chatId: string,
    userId: string,
    courseSlug: string,
  ): Promise<void> {
    const result = await this.progressService.findNextLesson(userId, courseSlug);

    if (result.status === "not-enrolled" || result.status === "no-course") {
      await this.sessionRepository.clear(chatId);
      await this.reply(
        chatId,
        '🤔 I couldn\'t find that course on your account. Reply "courses" to browse.',
      );
      return;
    }
    if (result.status === "complete") {
      await this.sessionRepository.clear(chatId);
      await this.reply(
        chatId,
        '🎉 You\'ve finished every lesson in this course! Reply "progress" to check your certificate status.',
      );
      return;
    }
    if (result.status === "locked") {
      await this.sessionRepository.clear(chatId);
      await this.reply(
        chatId,
        `🔒 ${result.reason} Open the course on the website to continue, or reply "learn" to try another course.`,
      );
      return;
    }

    const { lesson } = result;
    if (lesson.type === "QUIZ" && lesson.quizId) {
      await this.startQuiz(chatId, userId, courseSlug, lesson.quizId);
      return;
    }

    await this.sessionRepository.upsert(chatId, {
      flow: "learn",
      state: "viewing_lesson",
      context: { courseSlug, lessonId: lesson.id } satisfies LearnLessonContext,
    });
    await this.reply(chatId, this.renderLessonContent(lesson));
  }

  private renderLessonContent(lesson: LessonForDisplay): string {
    const header = `📘 *${lesson.title}*`;
    const type: LessonType = lesson.type;

    if (type === "VIDEO") {
      const notes = lesson.content.video ? `\n\n${lesson.content.video}` : "";
      const link = lesson.content.videoUrl ? `\n\n🎬 Watch here: ${lesson.content.videoUrl}` : "";
      return `${header}${notes}${link}\n\nReply "done" once you've watched it, or "exit" to stop.`;
    }
    if (type === "ASSIGNMENT") {
      const task = lesson.content.practicalTask ? `\n\n${lesson.content.practicalTask}` : "";
      return `${header}${task}\n\n📝 Reply "done" once you've completed this task, or "exit" to stop.`;
    }
    // READING and any other lesson type not yet built for chat (AUDIO/
    // FIELD_TASK/LIVE) fall back to showing the article body, if any.
    const article = lesson.content.article ? `\n\n${lesson.content.article}` : "";
    return `${header}${article}\n\nReply "done" when you've finished reading, or "exit" to stop.`;
  }

  private async startQuiz(
    chatId: string,
    userId: string,
    courseSlug: string,
    quizId: string,
  ): Promise<void> {
    let attempt;
    try {
      attempt = await this.quizService.startAttempt(userId, quizId);
    } catch (err) {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, `🚫 ${(err as Error).message}`);
      return;
    }

    const questions: QuizFlowQuestion[] = attempt.questions.map((question) => ({
      id: question.id,
      type: question.type,
      prompt: question.prompt,
      points: question.points,
      options: question.options.map((option, index) => ({
        id: option.id,
        letter: QUIZ_LETTERS[index] ?? String(index + 1),
        text: option.text,
      })),
    }));

    const context: LearnQuizContext = {
      courseSlug,
      attemptId: attempt.attemptId,
      questions,
      index: 0,
      answers: {},
    };
    await this.sessionRepository.upsert(chatId, {
      flow: "learn",
      state: "quiz_question",
      context,
    });
    await this.reply(chatId, `🧠 Quiz time! ${this.renderQuizQuestion(context)}`);
  }

  private renderQuizQuestion(context: LearnQuizContext): string {
    const question = context.questions[context.index];
    if (!question) return "Something went wrong with this quiz.";

    const header = `❓ Question ${String(context.index + 1)} of ${String(context.questions.length)} (${String(question.points)} pt${question.points === 1 ? "" : "s"})\n\n${question.prompt}`;

    if (question.type === "SHORT_TEXT") {
      return `${header}\n\n✍️ Type your answer.`;
    }

    const optionLines = question.options.map((option) => `${option.letter}) ${option.text}`);
    const instructions =
      question.type === "MULTI"
        ? 'Reply with the letters of all correct answers (e.g. "A C").'
        : "Reply with the letter of your answer.";
    return `${header}\n\n${optionLines.join("\n")}\n\n${instructions}`;
  }

  private async handleQuizAnswer(
    chatId: string,
    userId: string,
    context: LearnQuizContext,
    trimmed: string,
  ): Promise<void> {
    const question = context.questions[context.index];
    if (!question) {
      await this.sessionRepository.clear(chatId);
      await this.sendMenu(chatId);
      return;
    }

    let selectedOptionIds: string[];
    if (question.type === "SHORT_TEXT") {
      if (!trimmed) {
        await this.reply(chatId, "✍️ Please type an answer.");
        return;
      }
      selectedOptionIds = [trimmed];
    } else {
      const letters = trimmed
        .toUpperCase()
        .split(/[\s,]+/)
        .filter(Boolean);
      const matched = letters
        .map((letter) => question.options.find((option) => option.letter === letter))
        .filter((option): option is QuizLetterOption => Boolean(option));
      if (matched.length === 0) {
        await this.reply(chatId, `🤔 I didn't catch that.\n\n${this.renderQuizQuestion(context)}`);
        return;
      }
      selectedOptionIds = matched.map((option) => option.id);
    }

    const updatedAnswers = { ...context.answers, [question.id]: selectedOptionIds };
    const nextIndex = context.index + 1;

    if (nextIndex < context.questions.length) {
      const nextContext: LearnQuizContext = {
        ...context,
        answers: updatedAnswers,
        index: nextIndex,
      };
      await this.sessionRepository.upsert(chatId, {
        flow: "learn",
        state: "quiz_question",
        context: nextContext,
      });
      await this.reply(chatId, this.renderQuizQuestion(nextContext));
      return;
    }

    let result;
    try {
      result = await this.quizService.submitAttempt(
        userId,
        context.attemptId,
        updatedAnswers,
        "whatsapp",
      );
    } catch (err) {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, `🚫 ${(err as Error).message}`);
      return;
    }

    const attemptsNote =
      result.attemptsLeft === null
        ? " You can try again any time."
        : result.attemptsLeft > 0
          ? ` You have ${String(result.attemptsLeft)} attempt${result.attemptsLeft === 1 ? "" : "s"} left.`
          : " No attempts left.";
    const verdict = result.passed
      ? `🎉 You passed with a score of ${String(result.scorePct)}%!`
      : `😕 You scored ${String(result.scorePct)}% — that's below the pass mark.${attemptsNote}`;
    await this.reply(chatId, verdict);

    if (result.passed) {
      await this.presentNextLesson(chatId, userId, context.courseSlug);
    } else {
      await this.sessionRepository.clear(chatId);
      await this.reply(chatId, 'Reply "learn" any time to try again or continue another course.');
    }
  }

  // ---- Menu ----------------------------------------------------------

  /// Sends the menu and remembers that it was just shown, so the very next
  /// message gets one extra chance to be read as a bare 1-5 selection (see
  /// tryMenuSelection) before falling back to normal intent detection.
  private async sendMenu(chatId: string): Promise<void> {
    await this.sessionRepository.upsert(chatId, { flow: "menu", state: null, context: {} });
    await this.reply(chatId, this.menuText());
  }

  /// Returns true if `body` was a 1-5 menu selection and has already been
  /// handled — the caller falls back to normal intent detection otherwise,
  /// so typing the word itself (e.g. "courses") always still works too.
  private async tryMenuSelection(
    chatId: string,
    user: UserWithRoles,
    body: string,
  ): Promise<boolean> {
    const trimmed = body.trim();
    if (!/^[1-5]$/.test(trimmed)) return false;

    if (trimmed === "1") {
      await this.sendCourseList(chatId);
    } else if (trimmed === "2") {
      await this.sessionRepository.clear(chatId);
      await this.sendProgress(chatId, user.id);
    } else if (trimmed === "3") {
      await this.startLearning(chatId, user.id);
    } else if (trimmed === "4") {
      await this.sessionRepository.clear(chatId);
      await this.reply(
        chatId,
        '📝 To enrol, first reply "courses" to see what\'s available, then reply with the course number.',
      );
    } else {
      // "5" — STOP/START is a toggle, so flip whichever state they're in.
      await this.sessionRepository.clear(chatId);
      const optingIn = !user.whatsappOptedInAt;
      await this.userAuthRepository.setWhatsAppOptIn(user.id, optingIn);
      await this.reply(
        chatId,
        optingIn
          ? "🔔 You're subscribed again. Reply STOP any time to unsubscribe."
          : "🔕 You've been unsubscribed from reminders and offers. Reply START to subscribe again.",
      );
    }
    return true;
  }

  private menuText(): string {
    return (
      "🎓 Welcome to CENTOP Academy!\n\n" +
      "Here's what I can help with:\n" +
      '1️⃣ 📚 "courses" — browse what\'s available\n' +
      '2️⃣ 📈 "progress" — see how you\'re doing\n' +
      '3️⃣ 🧠 "learn" — study a course right here in chat\n' +
      '4️⃣ 📝 "enrol N" — enrol in course number N\n' +
      "5️⃣ 🔔 STOP / START — unsubscribe or resubscribe to reminders\n\n" +
      "Reply with a number or the word in quotes."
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
