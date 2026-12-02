import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { fetchDashboard, requestCertificate } from "../../../lib/api-client.js";

export const dashboardQueryOptions = queryOptions({
  queryKey: ["dashboard"],
  queryFn: () => fetchDashboard(),
});

export function useDashboard() {
  return useSuspenseQuery(dashboardQueryOptions);
}

export function useRequestCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (courseSlug: string) => requestCertificate({ data: courseSlug }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dashboardQueryOptions.queryKey });
    },
  });
}
