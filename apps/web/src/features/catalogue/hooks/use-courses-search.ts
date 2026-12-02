import { CourseListResponseSchema, type CourseListQuery } from "@centop/contracts";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { fetchCourses } from "../../../lib/api-client.js";

export function coursesQueryOptions(query: CourseListQuery) {
  return queryOptions({
    queryKey: ["courses", query],
    queryFn: async () => CourseListResponseSchema.parse(await fetchCourses({ data: query })),
  });
}

/**
 * Loads the first page via a suspense query (so the route loader can
 * prefetch it) and accumulates subsequent "load more" pages in local state,
 * keyed off the filter portion of the query so changing a filter starts a
 * fresh accumulation rather than appending to stale results.
 */
export function useCourseResults(filters: CourseListQuery) {
  const queryClient = useQueryClient();
  const filtersKey = JSON.stringify(filters);
  const firstPage = useSuspenseQuery(coursesQueryOptions(filters));

  const [state, setState] = useState(() => ({ key: filtersKey, data: firstPage.data }));
  if (state.key !== filtersKey) {
    setState({ key: filtersKey, data: firstPage.data });
  }

  const [isLoadingMore, setIsLoadingMore] = useState(false);

  async function loadMore() {
    const cursor = state.data.nextCursor;
    if (!cursor) return;
    setIsLoadingMore(true);
    try {
      const next = await queryClient.query(coursesQueryOptions({ ...filters, cursor }));
      setState((prev) => ({
        key: prev.key,
        data: { ...next, items: [...prev.data.items, ...next.items] },
      }));
    } finally {
      setIsLoadingMore(false);
    }
  }

  return { data: state.data, loadMore, isLoadingMore };
}
