import type {
  AddCohortMemberRequest,
  CreateCohortRequest,
  SendCohortMessageRequest,
  UpdateCohortMemberRoleRequest,
  UpdateCohortRequest,
} from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addCohortMember,
  createCohort,
  deleteCohort,
  fetchCohort,
  fetchCohortMembers,
  fetchCohortMessages,
  fetchCohorts,
  removeCohortMember,
  sendCohortMessage,
  updateCohort,
  updateCohortMemberRole,
} from "../../../lib/api-client.js";

export const cohortsQueryOptions = queryOptions({
  queryKey: ["cohorts"],
  queryFn: () => fetchCohorts(),
});

export function useCohorts() {
  return useQuery(cohortsQueryOptions);
}

export function cohortQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["cohorts", id],
    queryFn: () => fetchCohort({ data: id }),
  });
}

export function useCohort(id: string) {
  return useQuery(cohortQueryOptions(id));
}

export function cohortMembersQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["cohorts", id, "members"],
    queryFn: () => fetchCohortMembers({ data: id }),
  });
}

export function useCohortMembers(id: string) {
  return useQuery(cohortMembersQueryOptions(id));
}

export function cohortMessagesQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["cohorts", id, "messages"],
    queryFn: () => fetchCohortMessages({ data: id }),
  });
}

export function useCohortMessages(id: string) {
  return useQuery({ ...cohortMessagesQueryOptions(id), refetchInterval: 8000 });
}

function useInvalidateCohorts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["cohorts"] });
}

export function useCreateCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (input: CreateCohortRequest) => createCohort({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (input: { id: string } & UpdateCohortRequest) => updateCohort({ data: input }),
    onSuccess: invalidate,
  });
}

export function useDeleteCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (id: string) => deleteCohort({ data: id }),
    onSuccess: invalidate,
  });
}

function useInvalidateCohortMembers(cohortId: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["cohorts", cohortId, "members"] });
    void queryClient.invalidateQueries({ queryKey: ["cohorts"] });
  };
}

export function useAddCohortMember(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (input: AddCohortMemberRequest) =>
      addCohortMember({ data: { id: cohortId, ...input } }),
    onSuccess: invalidate,
  });
}

export function useUpdateCohortMemberRole(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (input: { userId: string } & UpdateCohortMemberRoleRequest) =>
      updateCohortMemberRole({ data: { id: cohortId, ...input } }),
    onSuccess: invalidate,
  });
}

export function useRemoveCohortMember(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (userId: string) => removeCohortMember({ data: { id: cohortId, userId } }),
    onSuccess: invalidate,
  });
}

export function useSendCohortMessage(cohortId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SendCohortMessageRequest) =>
      sendCohortMessage({ data: { id: cohortId, ...input } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cohorts", cohortId, "messages"] });
    },
  });
}
