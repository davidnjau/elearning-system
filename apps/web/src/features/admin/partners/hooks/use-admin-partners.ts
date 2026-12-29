import type { PartnerInput, PartnerListQuery } from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createPartner,
  fetchAdminPartner,
  fetchPartners,
  setPartnerStatus,
  updatePartner,
} from "../../../../lib/api-client.js";

export function partnersQueryOptions(filter: PartnerListQuery = {}) {
  return queryOptions({
    queryKey: ["admin", "partners", filter],
    queryFn: () => fetchPartners({ data: filter }),
  });
}

export function useAdminPartners(filter: PartnerListQuery = {}) {
  return useQuery(partnersQueryOptions(filter));
}

export function adminPartnerQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["admin", "partners", id],
    queryFn: () => fetchAdminPartner({ data: id }),
  });
}

export function useAdminPartner(id: string) {
  return useQuery(adminPartnerQueryOptions(id));
}

function useInvalidatePartners() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin", "partners"] });
}

export function useCreatePartner() {
  const invalidate = useInvalidatePartners();
  return useMutation({
    mutationFn: (input: PartnerInput) => createPartner({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdatePartner() {
  const invalidate = useInvalidatePartners();
  return useMutation({
    mutationFn: (input: { id: string } & PartnerInput) => updatePartner({ data: input }),
    onSuccess: invalidate,
  });
}

export function useSetPartnerStatus() {
  const invalidate = useInvalidatePartners();
  return useMutation({
    mutationFn: (input: { id: string; isActive: boolean }) => setPartnerStatus({ data: input }),
    onSuccess: invalidate,
  });
}
