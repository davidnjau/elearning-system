import type { AdminCourseListQuery, CourseStatus } from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchAdminCourses,
  updateAdminCourseFeatured,
  updateAdminCourseStatus,
} from "../../../../lib/api-client.js";

export function adminCoursesQueryOptions(filter: AdminCourseListQuery = {}) {
  return queryOptions({
    queryKey: ["admin", "courses", filter],
    queryFn: () => fetchAdminCourses({ data: filter }),
  });
}

export function useAdminCourses(filter: AdminCourseListQuery = {}) {
  return useQuery(adminCoursesQueryOptions(filter));
}

function useInvalidateAdminCourses() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
}

export function useUpdateAdminCourseStatus() {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: (input: { id: string; status: CourseStatus }) =>
      updateAdminCourseStatus({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminCourseFeatured() {
  const invalidate = useInvalidateAdminCourses();
  return useMutation({
    mutationFn: (input: { id: string; isFeatured: boolean }) =>
      updateAdminCourseFeatured({ data: input }),
    onSuccess: invalidate,
  });
}
