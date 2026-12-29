import { useQuery } from "@tanstack/react-query";

import { fetchWhatsAppQr, fetchWhatsAppSessionStatus } from "../../../lib/api-client.js";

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

export { LINKED_STATUS };
