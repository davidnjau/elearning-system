import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchAdminDashboard } from "../../../../lib/api-client.js";

export const adminDashboardQueryOptions = queryOptions({
  queryKey: ["admin", "dashboard"],
  queryFn: () => fetchAdminDashboard(),
});

export function useAdminDashboard() {
  return useQuery(adminDashboardQueryOptions);
}
