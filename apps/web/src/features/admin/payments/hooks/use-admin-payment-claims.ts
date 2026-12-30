import type { AdminPaymentClaimListQuery } from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { decidePaymentClaim, fetchAdminPaymentClaims } from "../../../../lib/api-client.js";

export function adminPaymentClaimsQueryOptions(filter: AdminPaymentClaimListQuery) {
  return queryOptions({
    queryKey: ["admin", "payment-claims", filter.status, filter.search ?? ""],
    queryFn: () => fetchAdminPaymentClaims({ data: filter }),
  });
}

export function useAdminPaymentClaims(filter: AdminPaymentClaimListQuery) {
  return useQuery(adminPaymentClaimsQueryOptions(filter));
}

export function useDecidePaymentClaim() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; decision: "approve" | "reject"; note?: string }) =>
      decidePaymentClaim({ data: input }),
    onSuccess: () => {
      // Approving/rejecting moves a claim between tabs — invalidate every
      // status/search variant, not just the one currently being viewed.
      void queryClient.invalidateQueries({ queryKey: ["admin", "payment-claims"] });
    },
  });
}
