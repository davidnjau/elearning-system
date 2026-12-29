import type { ResetPasswordRequest } from "@centop/contracts";
import { useMutation } from "@tanstack/react-query";

import { resetPassword } from "../../../lib/api-client.js";

export function useResetPassword() {
  return useMutation({
    mutationFn: (input: ResetPasswordRequest) => resetPassword({ data: input }),
  });
}
