import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface CourseRevenueRow {
  courseId: string;
  title: string;
  instructorUserId: string;
  instructorName: string;
  priceMinor: number;
  enrollmentCount: number;
}

export interface LearnerSpendRow {
  userId: string;
  name: string;
  enrollmentCount: number;
  totalSpentMinor: number;
}

@Injectable()
export class AdminFinanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// One row per course — list price * enrollment count is the whole
  /// revenue estimate (no real Order/Payment data exists yet, see
  /// AdminFinanceService for the "this is an estimate" framing).
  async getCourseRevenue(): Promise<CourseRevenueRow[]> {
    const courses = await this.prisma.course.findMany({
      select: {
        id: true,
        title: true,
        priceMinor: true,
        instructorUserId: true,
        instructor: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
    });
    return courses.map((course) => ({
      courseId: course.id,
      title: course.title,
      instructorUserId: course.instructorUserId,
      instructorName: course.instructor.name,
      priceMinor: course.priceMinor,
      enrollmentCount: course._count.enrollments,
    }));
  }

  /// Current (open-ended) commission rate per instructor, for the
  /// disbursement estimate.
  async getInstructorCommissionRates(): Promise<Map<string, number>> {
    const agreements = await this.prisma.instructorAgreement.findMany({
      where: { effectiveTo: null },
      select: { instructorId: true, commissionBps: true },
    });
    return new Map(
      agreements.map((agreement) => [agreement.instructorId, agreement.commissionBps]),
    );
  }

  async getLearnerSpend(): Promise<LearnerSpendRow[]> {
    const enrollments = await this.prisma.enrollment.findMany({
      select: {
        userId: true,
        user: { select: { name: true } },
        course: { select: { priceMinor: true } },
      },
    });

    const byLearner = new Map<string, LearnerSpendRow>();
    for (const enrollment of enrollments) {
      const existing = byLearner.get(enrollment.userId);
      if (existing) {
        existing.enrollmentCount += 1;
        existing.totalSpentMinor += enrollment.course.priceMinor;
      } else {
        byLearner.set(enrollment.userId, {
          userId: enrollment.userId,
          name: enrollment.user.name,
          enrollmentCount: 1,
          totalSpentMinor: enrollment.course.priceMinor,
        });
      }
    }
    return [...byLearner.values()];
  }
}
