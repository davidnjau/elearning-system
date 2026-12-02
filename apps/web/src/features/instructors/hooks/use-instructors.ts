import { InstructorSummarySchema } from "@centop/contracts";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";

import { fetchInstructors } from "../../../lib/api-client.js";

const InstructorListSchema = z.array(InstructorSummarySchema);

export const instructorsQueryOptions = queryOptions({
  queryKey: ["instructors"],
  queryFn: async () => InstructorListSchema.parse(await fetchInstructors()),
});

export function useInstructors() {
  return useSuspenseQuery(instructorsQueryOptions);
}
