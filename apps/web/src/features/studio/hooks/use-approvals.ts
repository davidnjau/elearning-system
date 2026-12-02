import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import {
  bulkApproveCertificate,
  bulkApproveUnlock,
  decideCertificateRequest,
  decideUnlockRequest,
  fetchApprovalsInbox,
} from "../../../lib/api-client.js";

export const approvalsInboxQueryOptions = queryOptions({
  queryKey: ["studio", "approvals"],
  queryFn: () => fetchApprovalsInbox(),
});

export function useApprovalsInbox() {
  return useSuspenseQuery(approvalsInboxQueryOptions);
}

function useInvalidateApprovals() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: approvalsInboxQueryOptions.queryKey });
}

export function useDecideUnlockRequest() {
  const invalidate = useInvalidateApprovals();
  return useMutation({
    mutationFn: (input: { id: string; decision: "approve" | "reject"; note?: string }) =>
      decideUnlockRequest({ data: input }),
    onSuccess: invalidate,
  });
}

export function useDecideCertificateRequest() {
  const invalidate = useInvalidateApprovals();
  return useMutation({
    mutationFn: (input: { id: string; decision: "approve" | "reject"; note?: string }) =>
      decideCertificateRequest({ data: input }),
    onSuccess: invalidate,
  });
}

export function useBulkApproveUnlock() {
  const invalidate = useInvalidateApprovals();
  return useMutation({
    mutationFn: (ids: string[]) => bulkApproveUnlock({ data: ids }),
    onSuccess: invalidate,
  });
}

export function useBulkApproveCertificate() {
  const invalidate = useInvalidateApprovals();
  return useMutation({
    mutationFn: (ids: string[]) => bulkApproveCertificate({ data: ids }),
    onSuccess: invalidate,
  });
}
