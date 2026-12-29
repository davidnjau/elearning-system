import { useMutation } from "@tanstack/react-query";

import { createWhatsAppLinkToken } from "../../../lib/api-client.js";

export function useCreateWhatsAppLinkToken() {
  return useMutation({
    mutationFn: () => createWhatsAppLinkToken(),
  });
}
