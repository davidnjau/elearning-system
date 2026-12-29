import type { MeResponse, UpdateNotificationPreferenceRequest } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateWhatsAppNotifications } from "../../../lib/api-client.js";
import { meQueryOptions } from "../../auth/hooks/use-me.js";

export function useUpdateWhatsAppNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateNotificationPreferenceRequest) =>
      updateWhatsAppNotifications({ data: input }),
    onSuccess: (result) => {
      queryClient.setQueryData(meQueryOptions.queryKey, (current: MeResponse | null | undefined) =>
        current ? { ...current, whatsappOptedIn: result.optedIn } : current,
      );
    },
  });
}
