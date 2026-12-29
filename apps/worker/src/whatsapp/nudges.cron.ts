import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import type { Queue } from "bullmq";

import { logger } from "../logger.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { WHATSAPP_OUTBOUND_QUEUE } from "../queue.module.js";

import type { WhatsAppSendJobData } from "./outbound.processor.js";

const INACTIVITY_OFFSETS_DAYS = [3, 7, 14];

function daysSince(date: Date, now: Date): number {
  return Math.floor((now.getTime() - date.getTime()) / 86_400_000);
}

function toChatId(phone: string): string {
  return `${phone}@c.us`;
}

/// Worker-side half of the spec's "F. Nudges" workflow (section 12/C8) —
/// daily cron, inactive 3/7/14 days, WhatsApp leg only (email/SMS land
/// separately). Fires at 05:00 UTC = 08:00 Africa/Nairobi (no DST there),
/// which keeps it outside the spec's 21:00-07:00 quiet hours without
/// needing per-user timezone math for this first pass.
@Injectable()
export class WhatsAppNudgesCron {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(WHATSAPP_OUTBOUND_QUEUE) private readonly queue: Queue<WhatsAppSendJobData>,
  ) {}

  @Cron("0 5 * * *")
  async sendInactivityNudges(): Promise<void> {
    const now = new Date();
    const candidates = await this.prisma.user.findMany({
      where: {
        phone: { not: null },
        whatsappOptedInAt: { not: null },
        enrollments: { some: { certificateIssuedAt: null } },
      },
      select: {
        id: true,
        name: true,
        phone: true,
        enrollments: {
          where: { certificateIssuedAt: null },
          select: {
            enrolledAt: true,
            course: { select: { title: true } },
          },
        },
        lessonProgress: {
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { updatedAt: true },
        },
      },
    });

    let sent = 0;
    for (const user of candidates) {
      if (!user.phone) continue;
      const lastActivity = user.lessonProgress[0]?.updatedAt ?? user.enrollments[0]?.enrolledAt;
      if (!lastActivity) continue;

      const inactiveDays = daysSince(lastActivity, now);
      if (!INACTIVITY_OFFSETS_DAYS.includes(inactiveDays)) continue;

      const courseTitle = user.enrollments[0]?.course.title ?? "your course";
      const text =
        `👋 Hi ${user.name.split(" ")[0] ?? "there"}! It's been a while since you worked on ` +
        `"${courseTitle}" on CENTOP Academy. Pick up where you left off whenever you're ready — ` +
        `reply "learn" to continue, "progress" to see how far you've got, or "courses" to explore something new.`;

      const send = await this.prisma.whatsAppSend.create({
        data: {
          chatPhone: toChatId(user.phone),
          module: "nudges",
          kind: "inactivity_nudge",
          payload: { type: "text", text },
        },
      });
      await this.queue.add("send", { sendId: send.id });
      sent += 1;
    }

    logger.info({ sent, candidates: candidates.length }, "WhatsApp inactivity nudges enqueued");
  }
}
