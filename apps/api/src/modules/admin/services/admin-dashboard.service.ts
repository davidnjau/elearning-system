import type { AdminDashboardIncomeWindow, AdminDashboardResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import {
  AdminDashboardRepository,
  type DashboardCourseRow,
  type DashboardEnrollmentRow,
  type DashboardInstructorRow,
} from "../repositories/admin-dashboard.repository.js";

interface EnrollmentStat extends DashboardEnrollmentRow {
  totalLessonCount: number;
  completedLessonCount: number;
  percentComplete: number;
}

function affiliationLabel(instructor: DashboardInstructorRow): string {
  if (instructor.affiliationType === "PARTNER") return instructor.partnerName ?? "Partner";
  if (instructor.affiliationType === "CENTAFRIQUE") return "Centafrique in-house";
  return "Individual";
}

const DAY_MS = 24 * 60 * 60 * 1000;
const INCOME_WINDOWS: { label: AdminDashboardIncomeWindow["label"]; days: number }[] = [
  { label: "Today", days: 1 },
  { label: "This week", days: 7 },
  { label: "This month", days: 30 },
  { label: "3 months", days: 90 },
  { label: "6 months", days: 180 },
  { label: "1 year", days: 365 },
];

/// Gross = list price summed over the given enrollments. Net = gross minus
/// what's owed to each enrollment's course's instructor under their current
/// commission rate — the platform's own retained share, same definition as
/// the finance dashboard's netIncomeMinor.
function computeGrossNetMinor(
  enrollments: DashboardEnrollmentRow[],
  courseById: Map<string, DashboardCourseRow>,
  instructorByUserId: Map<string, DashboardInstructorRow>,
): { grossMinor: number; netMinor: number } {
  let grossMinor = 0;
  let payoutsMinor = 0;
  for (const enrollment of enrollments) {
    const course = courseById.get(enrollment.courseId);
    if (!course) continue;
    grossMinor += course.priceMinor;
    const instructor = instructorByUserId.get(course.instructorUserId);
    if (instructor?.commissionBps != null) {
      payoutsMinor += Math.round((course.priceMinor * instructor.commissionBps) / 10000);
    }
  }
  return { grossMinor, netMinor: grossMinor - payoutsMinor };
}

@Injectable()
export class AdminDashboardService {
  constructor(private readonly repository: AdminDashboardRepository) {}

  async getDashboard(): Promise<AdminDashboardResponse> {
    const [
      learnerCount,
      learnersEnrolledCount,
      activePartnerCount,
      instructorRows,
      courseRows,
      enrollmentRows,
      weeklyActiveLearnerCount,
    ] = await Promise.all([
      this.repository.countLearners(),
      this.repository.countLearnersWithEnrollment(),
      this.repository.countActivePartners(),
      this.repository.getInstructorRows(),
      this.repository.getCourseRows(),
      this.repository.getEnrollmentRows(),
      this.repository.countWeeklyActiveLearners(),
    ]);

    const courseById = new Map(courseRows.map((course) => [course.id, course]));
    const instructorByUserId = new Map(instructorRows.map((row) => [row.userId, row]));

    const allLessonIds = courseRows.flatMap((course) => course.lessonIds);
    const completedKeys = await this.repository.getCompletedLessonKeys(allLessonIds);

    const enrollmentStats: EnrollmentStat[] = enrollmentRows.map((enrollment) => {
      const course = courseById.get(enrollment.courseId);
      const lessonIds = course?.lessonIds ?? [];
      const completedLessonCount = lessonIds.filter((lessonId) =>
        completedKeys.has(`${enrollment.userId}:${lessonId}`),
      ).length;
      const totalLessonCount = lessonIds.length;
      return {
        ...enrollment,
        totalLessonCount,
        completedLessonCount,
        percentComplete:
          totalLessonCount > 0 ? Math.round((completedLessonCount / totalLessonCount) * 100) : 0,
      };
    });

    const enrollmentCount = enrollmentRows.length;
    const paidEnrollmentCount = enrollmentRows.filter(
      (enrollment) => !courseById.get(enrollment.courseId)?.isFree,
    ).length;
    const completedEnrollmentCount = enrollmentStats.filter(
      (stat) => stat.totalLessonCount > 0 && stat.percentComplete === 100,
    ).length;

    const estimatedRevenueKsh = enrollmentRows.reduce((sum, enrollment) => {
      const course = courseById.get(enrollment.courseId);
      return sum + Math.round((course?.priceMinor ?? 0) / 100);
    }, 0);

    const revenueMinorByInstructor = new Map<string, number>();
    for (const enrollment of enrollmentRows) {
      const course = courseById.get(enrollment.courseId);
      if (!course) continue;
      revenueMinorByInstructor.set(
        course.instructorUserId,
        (revenueMinorByInstructor.get(course.instructorUserId) ?? 0) + course.priceMinor,
      );
    }
    let estimatedPayoutsDueMinor = 0;
    let payoutEligibleInstructorCount = 0;
    for (const [userId, revenueMinor] of revenueMinorByInstructor) {
      const instructor = instructorByUserId.get(userId);
      if (revenueMinor === 0 || instructor?.commissionBps == null) continue;
      estimatedPayoutsDueMinor += Math.round((revenueMinor * instructor.commissionBps) / 10000);
      payoutEligibleInstructorCount += 1;
    }

    const courseCountByInstructor = new Map<string, number>();
    for (const course of courseRows) {
      courseCountByInstructor.set(
        course.instructorUserId,
        (courseCountByInstructor.get(course.instructorUserId) ?? 0) + 1,
      );
    }
    const enrollmentCountByInstructor = new Map<string, number>();
    for (const enrollment of enrollmentRows) {
      const course = courseById.get(enrollment.courseId);
      if (!course) continue;
      enrollmentCountByInstructor.set(
        course.instructorUserId,
        (enrollmentCountByInstructor.get(course.instructorUserId) ?? 0) + 1,
      );
    }

    const partnerRows = instructorRows
      .filter((instructor) => instructor.affiliationType === "PARTNER" && instructor.partnerId)
      .map((instructor) => {
        const theirEnrollments = enrollmentRows.filter(
          (enrollment) =>
            courseById.get(enrollment.courseId)?.instructorUserId === instructor.userId,
        );
        const { grossMinor, netMinor } = computeGrossNetMinor(
          theirEnrollments,
          courseById,
          instructorByUserId,
        );
        return {
          partnerId: instructor.partnerId ?? "",
          partnerName: instructor.partnerName ?? "",
          instructorName: instructor.name,
          courseCount: courseCountByInstructor.get(instructor.userId) ?? 0,
          enrollmentCount: enrollmentCountByInstructor.get(instructor.userId) ?? 0,
          estimatedRevenueKsh: Math.round(grossMinor / 100),
          estimatedNetKsh: Math.round(netMinor / 100),
        };
      });

    const instructorTableRows = instructorRows.map((instructor) => {
      const earnedMinor = revenueMinorByInstructor.get(instructor.userId) ?? 0;
      const payoutMinor =
        instructor.commissionBps == null
          ? 0
          : Math.round((earnedMinor * instructor.commissionBps) / 10000);
      return {
        userId: instructor.userId,
        name: instructor.name,
        affiliationLabel: affiliationLabel(instructor),
        commissionBps: instructor.commissionBps,
        frequency: instructor.frequency,
        courseCount: courseCountByInstructor.get(instructor.userId) ?? 0,
        enrollmentCount: enrollmentCountByInstructor.get(instructor.userId) ?? 0,
        estimatedEarnedKsh: Math.round(earnedMinor / 100),
        estimatedPayoutKsh: instructor.commissionBps == null ? null : Math.round(payoutMinor / 100),
        estimatedNetKsh: Math.round((earnedMinor - payoutMinor) / 100),
      };
    });

    const incomeWindows: AdminDashboardIncomeWindow[] = INCOME_WINDOWS.map(({ label, days }) => {
      const cutoff = new Date(Date.now() - days * DAY_MS);
      const windowEnrollments = enrollmentRows.filter(
        (enrollment) => enrollment.enrolledAt >= cutoff,
      );
      const { grossMinor, netMinor } = computeGrossNetMinor(
        windowEnrollments,
        courseById,
        instructorByUserId,
      );
      return { label, grossKsh: Math.round(grossMinor / 100), netKsh: Math.round(netMinor / 100) };
    });

    const courseTableRows = courseRows.map(
      (course): AdminDashboardResponse["courseRows"][number] => {
        const courseEnrollments = enrollmentStats.filter((stat) => stat.courseId === course.id);
        let progressLabel = "—";
        if (courseEnrollments.length > 0) {
          const avgPercent = Math.round(
            courseEnrollments.reduce((sum, stat) => sum + stat.percentComplete, 0) /
              courseEnrollments.length,
          );
          progressLabel = avgPercent === 100 ? "Complete" : `${String(avgPercent)}% complete`;
        }
        const instructor = instructorByUserId.get(course.instructorUserId);
        return {
          courseId: course.id,
          courseSlug: course.slug,
          title: course.title,
          instructorName: instructor?.name ?? "—",
          enrollmentCount: courseEnrollments.length,
          progressLabel,
          estimatedRevenueKsh: course.isFree
            ? 0
            : Math.round((course.priceMinor * courseEnrollments.length) / 100),
        };
      },
    );

    return {
      stats: {
        learnerCount,
        learnersEnrolledCount,
        learnersNotEnrolledCount: learnerCount - learnersEnrolledCount,
        activePartnerCount,
        instructorCount: instructorRows.length,
        partnerInstructorCount: instructorRows.filter((i) => i.affiliationType === "PARTNER")
          .length,
        individualInstructorCount: instructorRows.filter((i) => i.affiliationType === "INDIVIDUAL")
          .length,
        inHouseInstructorCount: instructorRows.filter((i) => i.affiliationType === "CENTAFRIQUE")
          .length,
        courseCount: courseRows.length,
        freeCourseCount: courseRows.filter((course) => course.isFree).length,
        paidCourseCount: courseRows.filter((course) => !course.isFree).length,
        enrollmentCount,
        paidEnrollmentCount,
        freeEnrollmentCount: enrollmentCount - paidEnrollmentCount,
        completionRatePct:
          enrollmentCount > 0 ? Math.round((completedEnrollmentCount / enrollmentCount) * 100) : 0,
        completedEnrollmentCount,
        estimatedRevenueKsh,
        estimatedPayoutsDueKsh: Math.round(estimatedPayoutsDueMinor / 100),
        payoutEligibleInstructorCount,
        weeklyActiveLearnerCount,
      },
      funnel: {
        enrolled: enrollmentCount,
        started: enrollmentStats.filter((stat) => stat.completedLessonCount > 0).length,
        halfway: enrollmentStats.filter(
          (stat) => stat.totalLessonCount > 0 && stat.percentComplete >= 50,
        ).length,
        completed: completedEnrollmentCount,
        certificate: enrollmentRows.filter((enrollment) => enrollment.certificateIssuedAt).length,
      },
      incomeWindows,
      partnerRows,
      instructorRows: instructorTableRows,
      courseRows: courseTableRows,
      isEstimate: true,
      generatedAt: new Date().toISOString(),
    };
  }
}
