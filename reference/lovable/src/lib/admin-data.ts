import { courses } from "@/lib/academy-data";
import { enrollmentProgress, type SampleLearner } from "@/lib/learner-data";
import { learnerCertificates } from "@/lib/academy-features";

/** Sample-only platform overview computed from the current learner list. */
export function adminOverview(learners: SampleLearner[]) {
  const rows = learners.flatMap((l) =>
    l.enrollments
      .map((e) => ({ learner: l, progress: enrollmentProgress(e) }))
      .filter((r) => r.progress),
  );
  const revenue = rows.reduce((sum, r) => sum + (r.progress?.course.price ?? 0), 0);
  const certificates = learners.flatMap(learnerCertificates);
  const avg = rows.length
    ? Math.round(rows.reduce((s, r) => s + (r.progress?.percent ?? 0), 0) / rows.length)
    : 0;
  const byCourse = courses.map((c) => {
    const enrolled = rows.filter((r) => r.progress?.course.slug === c.slug);
    return {
      course: c,
      enrolled: enrolled.length,
      revenue: enrolled.length * c.price,
      completed: enrolled.filter((r) => r.progress?.percent === 100).length,
    };
  });
  return {
    learners: learners.length,
    enrollments: rows.length,
    revenue,
    certificates,
    averageProgress: avg,
    byCourse,
    rows,
  };
}
