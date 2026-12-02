import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCourseOutline } from "../../../lib/api-client.js";

export function enrollmentStatusQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["enrollment-status", slug],
    queryFn: async () => (await fetchCourseOutline({ data: slug })).enrolled,
  });
}

/** Regular (non-suspense) query — a safe "not enrolled" default while loading avoids flicker. */
export function useEnrollmentStatus(slug: string) {
  return useQuery(enrollmentStatusQueryOptions(slug));
}
