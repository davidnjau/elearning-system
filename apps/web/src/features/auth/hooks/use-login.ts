import type { LoginRequest } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { loginUser } from "../../../lib/api-client.js";

import { meQueryOptions } from "./use-me.js";

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginRequest) => loginUser({ data: input }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryOptions.queryKey, user);
    },
  });
}
