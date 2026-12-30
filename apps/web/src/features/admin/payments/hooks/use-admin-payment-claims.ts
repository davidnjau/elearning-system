import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { decidePaymentClaim, fetchAdminPaymentClaims } from "../../../../lib/api-client.js";

export const adminPaymentClaimsQueryOptions = queryOptions({
  queryKey: ["admin", "payment-claims"],
  queryFn: () => fetchAdminPaymentClaims(),
});

export function useAdminPaymentClaims() {
  return useSuspenseQuery(adminPaymentClaimsQueryOptions);
}

export function useDecidePaymentClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; decision: "approve" | "reject"; note?: string }) =>
      decidePaymentClaim({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminPaymentClaimsQueryOptions.queryKey });
    },
  });
}
