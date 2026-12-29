import type { AdminDisbursement, AdminFinanceSummary } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { AdminFinanceRepository } from "../repositories/admin-finance.repository.js";

const DEFAULT_CURRENCY = "KES";

@Injectable()
export class AdminFinanceService {
  constructor(private readonly financeRepository: AdminFinanceRepository) {}

  async getSummary(): Promise<AdminFinanceSummary> {
    const [courseRevenue, commissionRates, learnerSpend] = await Promise.all([
      this.financeRepository.getCourseRevenue(),
      this.financeRepository.getInstructorCommissionRates(),
      this.financeRepository.getLearnerSpend(),
    ]);

    const grossIncomeMinor = courseRevenue.reduce(
      (sum, course) => sum + course.priceMinor * course.enrollmentCount,
      0,
    );

    const disbursementByInstructor = new Map<string, AdminDisbursement>();
    for (const course of courseRevenue) {
      const revenue = course.priceMinor * course.enrollmentCount;
      if (revenue === 0) continue;
      const commissionBps = commissionRates.get(course.instructorUserId) ?? 0;
      const amountMinor = Math.round((revenue * commissionBps) / 10000);
      if (amountMinor === 0) continue;

      const existing = disbursementByInstructor.get(course.instructorUserId);
      if (existing) {
        existing.amountMinor += amountMinor;
      } else {
        disbursementByInstructor.set(course.instructorUserId, {
          instructorUserId: course.instructorUserId,
          instructorName: course.instructorName,
          amountMinor,
        });
      }
    }
    const disbursements = [...disbursementByInstructor.values()].sort(
      (a, b) => b.amountMinor - a.amountMinor,
    );
    const netIncomeMinor =
      grossIncomeMinor - disbursements.reduce((sum, item) => sum + item.amountMinor, 0);

    const topCourseRow = courseRevenue
      .map((course) => ({ ...course, revenueMinor: course.priceMinor * course.enrollmentCount }))
      .sort((a, b) => b.revenueMinor - a.revenueMinor)[0];
    const topCourse =
      topCourseRow && topCourseRow.revenueMinor > 0
        ? {
            courseId: topCourseRow.courseId,
            title: topCourseRow.title,
            revenueMinor: topCourseRow.revenueMinor,
            enrollmentCount: topCourseRow.enrollmentCount,
          }
        : null;

    const topLearnerRow = [...learnerSpend].sort(
      (a, b) => b.totalSpentMinor - a.totalSpentMinor || b.enrollmentCount - a.enrollmentCount,
    )[0];
    const topLearner = topLearnerRow ?? null;

    return {
      currency: DEFAULT_CURRENCY,
      grossIncomeMinor,
      netIncomeMinor,
      disbursements,
      topCourse,
      topLearner,
      isEstimate: true,
    };
  }
}
