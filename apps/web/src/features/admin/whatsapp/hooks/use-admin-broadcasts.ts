import type { CreateBroadcastRequest } from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createWhatsAppBroadcast, fetchWhatsAppBroadcasts } from "../../../../lib/api-client.js";

export const broadcastsQueryOptions = queryOptions({
  queryKey: ["admin", "whatsapp", "broadcasts"],
  queryFn: () => fetchWhatsAppBroadcasts(),
});

export function useAdminBroadcasts() {
  return useQuery(broadcastsQueryOptions);
}

export function useCreateBroadcast() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBroadcastRequest) => createWhatsAppBroadcast({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: broadcastsQueryOptions.queryKey });
    },
  });
}
