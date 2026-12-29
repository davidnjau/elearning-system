import type {
  AdminInstructorListQuery,
  InstructorAffiliationType,
  PayoutFrequency,
  UpdateUserDetailsRequest,
} from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createInstructorAgreement,
  fetchAdminInstructor,
  fetchAdminInstructors,
  fetchAgreementHistory,
  inviteInstructor,
  promoteExistingUser,
  updateInstructorAffiliation,
  updateInstructorDetails,
  updateInstructorStatus,
} from "../../../../lib/api-client.js";

export function adminInstructorsQueryOptions(filter: AdminInstructorListQuery = {}) {
  return queryOptions({
    queryKey: ["admin", "instructors", filter],
    queryFn: () => fetchAdminInstructors({ data: filter }),
  });
}

export function useAdminInstructors(filter: AdminInstructorListQuery = {}) {
  return useQuery(adminInstructorsQueryOptions(filter));
}

export function adminInstructorQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["admin", "instructors", id],
    queryFn: () => fetchAdminInstructor({ data: id }),
  });
}

export function useAdminInstructor(id: string) {
  return useQuery(adminInstructorQueryOptions(id));
}

export function agreementHistoryQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["admin", "instructors", id, "agreements"],
    queryFn: () => fetchAgreementHistory({ data: id }),
  });
}

export function useAgreementHistory(id: string) {
  return useQuery(agreementHistoryQueryOptions(id));
}

function useInvalidateAdminInstructors() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin", "instructors"] });
}

export function useInviteInstructor() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: {
      email?: string;
      phone?: string;
      name: string;
      commissionBps: number;
      frequency: PayoutFrequency;
      affiliationType: InstructorAffiliationType;
      partnerId?: string;
      message?: string;
    }) => inviteInstructor({ data: input }),
    onSuccess: invalidate,
  });
}

export function usePromoteExistingUser() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: {
      userId: string;
      commissionBps: number;
      frequency: PayoutFrequency;
      affiliationType: InstructorAffiliationType;
      partnerId?: string;
      note?: string;
    }) => promoteExistingUser({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateInstructorDetails() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: { id: string } & UpdateUserDetailsRequest) =>
      updateInstructorDetails({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateInstructorStatus() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: { id: string; action: "suspend" | "reactivate" | "offboard" }) =>
      updateInstructorStatus({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateInstructorAffiliation() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: {
      id: string;
      affiliationType: InstructorAffiliationType;
      partnerId?: string;
    }) => updateInstructorAffiliation({ data: input }),
    onSuccess: invalidate,
  });
}

export function useCreateInstructorAgreement() {
  const invalidate = useInvalidateAdminInstructors();
  return useMutation({
    mutationFn: (input: {
      id: string;
      commissionBps: number;
      frequency: PayoutFrequency;
      effectiveFrom: string;
      note?: string;
    }) => createInstructorAgreement({ data: input }),
    onSuccess: invalidate,
  });
}
