import type { SetWhatsAppLinkNumberRequest } from "@centop/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  fetchWhatsAppLinkNumber,
  fetchWhatsAppQr,
  fetchWhatsAppSessionStatus,
  restartWhatsAppSession,
  setWhatsAppLinkNumber,
} from "../../../lib/api-client.js";

const LINKED_STATUS = "WORKING";

export function useWhatsAppSessionStatus() {
  return useQuery({
    queryKey: ["admin", "whatsapp", "session", "status"],
    queryFn: () => fetchWhatsAppSessionStatus(),
    refetchInterval: (query) => (query.state.data?.status === LINKED_STATUS ? false : 3000),
  });
}

export function useWhatsAppQr(enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "whatsapp", "session", "qr"],
    queryFn: () => fetchWhatsAppQr(),
    enabled,
    refetchInterval: 15000,
  });
}

export function useWhatsAppLinkNumber() {
  return useQuery({
    queryKey: ["admin", "whatsapp", "session", "number"],
    queryFn: () => fetchWhatsAppLinkNumber(),
  });
}

export function useSetWhatsAppLinkNumber() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SetWhatsAppLinkNumberRequest) => setWhatsAppLinkNumber({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin", "whatsapp", "session", "number"],
      });
    },
  });
}

export function useRestartWhatsAppSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => restartWhatsAppSession(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "whatsapp", "session"] });
    },
  });
}

export { LINKED_STATUS };
