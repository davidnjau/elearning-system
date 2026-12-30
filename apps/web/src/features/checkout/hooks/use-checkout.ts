import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createPaymentClaim,
  fetchPaymentClaim,
  submitMpesaReference,
} from "../../../lib/api-client.js";

function paymentClaimQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["payment-claim", slug],
    queryFn: () => fetchPaymentClaim({ data: slug }),
  });
}

/// Polls while a claim is awaiting admin review (reference submitted, not
/// yet decided) — the only state where "someone else acting" can change
/// what this page should show without the learner doing anything.
export function usePaymentClaim(slug: string) {
  return useQuery({
    ...paymentClaimQueryOptions(slug),
    refetchInterval: (query) => {
      const claim = query.state.data;
      return claim?.status === "PENDING" && claim.mpesaReference ? 20_000 : false;
    },
  });
}

export function useCreatePaymentClaim(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => createPaymentClaim({ data: slug }),
    onSuccess: (claim) => {
      queryClient.setQueryData(paymentClaimQueryOptions(slug).queryKey, claim);
    },
  });
}

export function useSubmitMpesaReference(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mpesaReference: string) =>
      submitMpesaReference({ data: { slug, mpesaReference } }),
    onSuccess: (claim) => {
      queryClient.setQueryData(paymentClaimQueryOptions(slug).queryKey, claim);
    },
  });
}
