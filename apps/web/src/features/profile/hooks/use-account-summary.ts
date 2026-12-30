import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchAccountSummary } from "../../../lib/api-client.js";

export const accountSummaryQueryOptions = queryOptions({
  queryKey: ["account-summary"],
  queryFn: () => fetchAccountSummary(),
});

export function useAccountSummary() {
  return useSuspenseQuery(accountSummaryQueryOptions);
}
