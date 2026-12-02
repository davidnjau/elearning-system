import { CourseListResponseSchema, type CourseSummary } from "@centop/contracts";
import { useQuery } from "@tanstack/react-query";

import { fetchCourses } from "../../../lib/api-client.js";

/** Up to 2 courses from the same category, backfilled from the general list if short. */
export function useRelatedCourses(currentSlug: string, categorySlug: string) {
  const sameCategory = useQuery({
    queryKey: ["courses", "related", categorySlug],
    queryFn: async () =>
      CourseListResponseSchema.parse(
        await fetchCourses({ data: { category: categorySlug, limit: 3 } }),
      ),
  });

  const needsBackfill =
    (sameCategory.data?.items.filter((c) => c.slug !== currentSlug).length ?? 0) < 2;

  const general = useQuery({
    queryKey: ["courses", "related", "general"],
    queryFn: async () => CourseListResponseSchema.parse(await fetchCourses({ data: { limit: 3 } })),
    enabled: needsBackfill,
  });

  const related: CourseSummary[] = [];
  for (const course of sameCategory.data?.items ?? []) {
    if (course.slug !== currentSlug) related.push(course);
    if (related.length === 2) break;
  }
  if (related.length < 2) {
    for (const course of general.data?.items ?? []) {
      if (course.slug === currentSlug) continue;
      if (related.some((item) => item.slug === course.slug)) continue;
      related.push(course);
      if (related.length === 2) break;
    }
  }

  return related;
}
