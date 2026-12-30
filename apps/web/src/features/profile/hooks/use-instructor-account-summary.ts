import { useQuery } from "@tanstack/react-query";

import { fetchMyInstructorSummary } from "../../../lib/api-client.js";

/// A plain (non-suspense) query, gated by `enabled` — the instructor summary
/// only renders when the "instructor" role chip is active, so there's no
/// route-level prefetch backing it the way the learner summary has.
export function useInstructorAccountSummary(enabled: boolean) {
  return useQuery({
    queryKey: ["instructor-account-summary"],
    queryFn: () => fetchMyInstructorSummary(),
    enabled,
  });
}
