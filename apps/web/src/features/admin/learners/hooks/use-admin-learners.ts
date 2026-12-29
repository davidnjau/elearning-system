import type { AdminLearnerListQuery, UpdateUserDetailsRequest } from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchAdminLearner,
  fetchAdminLearners,
  updateLearnerDetails,
  updateLearnerStatus,
} from "../../../../lib/api-client.js";

export function adminLearnersQueryOptions(filter: AdminLearnerListQuery = {}) {
  return queryOptions({
    queryKey: ["admin", "learners", filter],
    queryFn: () => fetchAdminLearners({ data: filter }),
  });
}

export function useAdminLearners(filter: AdminLearnerListQuery = {}) {
  return useQuery(adminLearnersQueryOptions(filter));
}

export function adminLearnerQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["admin", "learners", id],
    queryFn: () => fetchAdminLearner({ data: id }),
  });
}

export function useAdminLearner(id: string) {
  return useQuery(adminLearnerQueryOptions(id));
}

export function useUpdateLearnerStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; action: "suspend" | "reactivate" }) =>
      updateLearnerStatus({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "learners"] });
    },
  });
}

export function useUpdateLearnerDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string } & UpdateUserDetailsRequest) =>
      updateLearnerDetails({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "learners"] });
    },
  });
}
