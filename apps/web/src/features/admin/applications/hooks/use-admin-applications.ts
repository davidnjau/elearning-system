import type {
  AdminPartnershipApplicationListQuery,
  ApprovePartnershipApplicationRequest,
  RejectPartnershipApplicationRequest,
} from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  approvePartnershipApplication,
  fetchAdminPartnershipApplications,
  rejectPartnershipApplication,
} from "../../../../lib/api-client.js";

export function adminApplicationsQueryOptions(filter: AdminPartnershipApplicationListQuery) {
  return queryOptions({
    queryKey: ["admin", "applications", filter.status, filter.search ?? ""],
    queryFn: () => fetchAdminPartnershipApplications({ data: filter }),
  });
}

export function useAdminApplications(filter: AdminPartnershipApplicationListQuery) {
  return useQuery(adminApplicationsQueryOptions(filter));
}

function useInvalidateApplications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
}

export function useApproveApplication() {
  const invalidate = useInvalidateApplications();
  return useMutation({
    mutationFn: (input: { id: string } & ApprovePartnershipApplicationRequest) =>
      approvePartnershipApplication({ data: input }),
    onSuccess: invalidate,
  });
}

export function useRejectApplication() {
  const invalidate = useInvalidateApplications();
  return useMutation({
    mutationFn: (input: { id: string } & RejectPartnershipApplicationRequest) =>
      rejectPartnershipApplication({ data: input }),
    onSuccess: invalidate,
  });
}
