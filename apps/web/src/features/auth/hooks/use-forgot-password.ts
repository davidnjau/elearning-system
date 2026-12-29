import type { ForgotPasswordRequest } from "@centop/contracts";
import { useMutation } from "@tanstack/react-query";

import { forgotPassword } from "../../../lib/api-client.js";

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: ForgotPasswordRequest) => forgotPassword({ data: input }),
  });
}
