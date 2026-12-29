import type { CourseStatus, InstructorAffiliationType, PayoutFrequency } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface DashboardInstructorRow {
  userId: string;
  name: string;
  affiliationType: InstructorAffiliationType;
  partnerId: string | null;
  partnerName: string | null;
  commissionBps: number | null;
  frequency: PayoutFrequency | null;
}

export interface DashboardCourseRow {
  id: string;
  slug: string;
  title: string;
  priceMinor: number;
  isFree: boolean;
  status: CourseStatus;
  instructorUserId: string;
  lessonIds: string[];
}

export interface DashboardEnrollmentRow {
  userId: string;
  courseId: string;
  enrolledAt: Date;
  certificateIssuedAt: Date | null;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AdminDashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  countLearners(): Promise<number> {
    return this.prisma.user.count({ where: { roles: { some: { role: "LEARNER" } } } });
  }

  countLearnersWithEnrollment(): Promise<number> {
    return this.prisma.user.count({
      where: { roles: { some: { role: "LEARNER" } }, enrollments: { some: {} } },
    });
  }

  countActivePartners(): Promise<number> {
    return this.prisma.partner.count({ where: { isActive: true } });
  }

  async getInstructorRows(): Promise<DashboardInstructorRow[]> {
    const profiles = await this.prisma.instructorProfile.findMany({
      include: {
        user: { select: { name: true } },
        partner: { select: { id: true, name: true } },
        agreements: { where: { effectiveTo: null }, take: 1 },
      },
    });
    return profiles.map((profile) => ({
      userId: profile.userId,
      name: profile.user.name,
      affiliationType: profile.affiliationType,
      partnerId: profile.partnerId,
      partnerName: profile.partner?.name ?? null,
      commissionBps: profile.agreements[0]?.commissionBps ?? null,
      frequency: profile.agreements[0]?.payoutFrequency ?? null,
    }));
  }

  async getCourseRows(): Promise<DashboardCourseRow[]> {
    const courses = await this.prisma.course.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        priceMinor: true,
        isFree: true,
        status: true,
        instructorUserId: true,
        publishedVersion: {
          select: { modules: { select: { lessons: { select: { id: true } } } } },
        },
      },
    });
    return courses.map((course) => ({
      id: course.id,
      slug: course.slug,
      title: course.title,
      priceMinor: course.priceMinor,
      isFree: course.isFree,
      status: course.status,
      instructorUserId: course.instructorUserId,
      lessonIds: (course.publishedVersion?.modules ?? []).flatMap((courseModule) =>
        courseModule.lessons.map((lesson) => lesson.id),
      ),
    }));
  }

  getEnrollmentRows(): Promise<DashboardEnrollmentRow[]> {
    return this.prisma.enrollment.findMany({
      select: { userId: true, courseId: true, enrolledAt: true, certificateIssuedAt: true },
    });
  }

  /// Keyed `${userId}:${lessonId}` for O(1) lookups when computing
  /// per-enrollment completion counts — one query for every enrollment's
  /// lessons combined, instead of one query per enrollment.
  async getCompletedLessonKeys(lessonIds: string[]): Promise<Set<string>> {
    if (lessonIds.length === 0) return new Set();
    const rows = await this.prisma.lessonProgress.findMany({
      where: { lessonId: { in: lessonIds }, completedAt: { not: null } },
      select: { userId: true, lessonId: true },
    });
    return new Set(rows.map((row) => `${row.userId}:${row.lessonId}`));
  }

  /// Approximates "weekly active" from LessonProgress.updatedAt — the only
  /// timestamped learner-activity signal that already exists. Not a true
  /// activity-event log (see CLAUDE.md build-guide notes), but needs no new
  /// schema to ship now.
  async countWeeklyActiveLearners(): Promise<number> {
    const since = new Date(Date.now() - WEEK_MS);
    const rows = await this.prisma.lessonProgress.findMany({
      where: { updatedAt: { gte: since } },
      select: { userId: true },
      distinct: ["userId"],
    });
    return rows.length;
  }
}
