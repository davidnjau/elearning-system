import { InstructorProfileSchema } from "@centop/contracts";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchInstructorDetail } from "../../../lib/api-client.js";

export function instructorDetailQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["instructor", slug],
    queryFn: async () => {
      const profile = await fetchInstructorDetail({ data: slug });
      return profile ? InstructorProfileSchema.parse(profile) : null;
    },
  });
}

export function useInstructorDetail(slug: string) {
  return useSuspenseQuery(instructorDetailQueryOptions(slug));
}
