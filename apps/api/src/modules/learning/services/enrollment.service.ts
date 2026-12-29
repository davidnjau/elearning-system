import type { EnrollResponse } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";

@Injectable()
export class EnrollmentService {
  constructor(
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly courseRepository: CourseRepository,
    private readonly userAuthRepository: UserAuthRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  /// source distinguishes a website enrollment from one the WhatsApp bot
  /// itself just completed — the bot already sends its own inline
  /// confirmation, so the generic learner notification would double up.
  /// The instructor ping fires either way: it's new information to them
  /// regardless of which channel the learner enrolled through.
  async enroll(
    userId: string,
    courseSlug: string,
    source: "web" | "whatsapp" = "web",
  ): Promise<EnrollResponse> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) {
      throw new NotFoundException(`Course "${courseSlug}" not found`);
    }

    const existing = await this.enrollmentRepository.findByUserAndCourse(userId, course.id);
    if (existing) {
      return { enrolled: true, alreadyEnrolled: true };
    }

    await this.enrollmentRepository.create(userId, course.id);
    await this.notify(userId, course.title, course.instructorUserId, source);
    return { enrolled: true, alreadyEnrolled: false };
  }

  private async notify(
    learnerUserId: string,
    courseTitle: string,
    instructorUserId: string,
    source: "web" | "whatsapp",
  ): Promise<void> {
    const [learner, instructor] = await Promise.all([
      this.userAuthRepository.findById(learnerUserId),
      this.userAuthRepository.findById(instructorUserId),
    ]);

    if (source === "web" && learner?.phone && learner.whatsappOptedInAt) {
      await this.sendService.enqueue({
        chatPhone: learner.phone,
        module: "notifications",
        kind: "enrollment_confirmed",
        payload: {
          type: "text",
          text: `🎉 You're enrolled in "${courseTitle}"! Reply "learn" to start, or "progress" any time to check how you're doing.`,
        },
      });
    }

    if (instructor?.phone && instructor.whatsappOptedInAt && instructorUserId !== learnerUserId) {
      await this.sendService.enqueue({
        chatPhone: instructor.phone,
        module: "notifications",
        kind: "instructor_new_enrollment",
        payload: {
          type: "text",
          text: `🙋 New enrollment: ${learner?.name ?? "A learner"} just enrolled in "${courseTitle}".`,
        },
      });
    }
  }
}
