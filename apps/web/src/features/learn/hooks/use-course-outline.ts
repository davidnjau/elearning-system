import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchCourseOutline } from "../../../lib/api-client.js";

export function courseOutlineQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["learn", slug, "outline"],
    queryFn: () => fetchCourseOutline({ data: slug }),
  });
}

export function useCourseOutline(slug: string) {
  return useSuspenseQuery(courseOutlineQueryOptions(slug));
}
