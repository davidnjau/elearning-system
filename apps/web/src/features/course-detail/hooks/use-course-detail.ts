import { CourseCurriculumSchema, CourseDetailSchema } from "@centop/contracts";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchCourseCurriculum, fetchCourseDetail } from "../../../lib/api-client.js";

export function courseDetailQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["course", slug],
    queryFn: async () => {
      const course = await fetchCourseDetail({ data: slug });
      return course ? CourseDetailSchema.parse(course) : null;
    },
  });
}

export function courseCurriculumQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["course", slug, "curriculum"],
    queryFn: async () => {
      const curriculum = await fetchCourseCurriculum({ data: slug });
      return curriculum ? CourseCurriculumSchema.parse(curriculum) : null;
    },
  });
}

export function useCourseDetail(slug: string) {
  return useSuspenseQuery(courseDetailQueryOptions(slug));
}

export function useCourseCurriculum(slug: string) {
  return useSuspenseQuery(courseCurriculumQueryOptions(slug));
}
