import type { SubmitPartnershipApplicationRequest } from "@centop/contracts";
import { useMutation } from "@tanstack/react-query";

import { submitPartnershipApplication } from "../../../lib/api-client.js";

export function useSubmitPartnershipApplication() {
  return useMutation({
    mutationFn: (input: SubmitPartnershipApplicationRequest) =>
      submitPartnershipApplication({ data: input }),
  });
}
