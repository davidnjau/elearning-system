import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchAdminFinanceSummary } from "../../../../lib/api-client.js";

export const adminFinanceSummaryQueryOptions = queryOptions({
  queryKey: ["admin", "finances"],
  queryFn: () => fetchAdminFinanceSummary(),
});

export function useAdminFinanceSummary() {
  return useQuery(adminFinanceSummaryQueryOptions);
}
