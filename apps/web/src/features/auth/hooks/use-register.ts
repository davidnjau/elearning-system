import type { RegisterRequest } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { registerUser } from "../../../lib/api-client.js";

import { meQueryOptions } from "./use-me.js";

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterRequest) => registerUser({ data: input }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryOptions.queryKey, user);
    },
  });
}
