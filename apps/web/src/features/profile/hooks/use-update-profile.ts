import type { MeResponse, UpdateProfileRequest } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateProfile } from "../../../lib/api-client.js";
import { meQueryOptions } from "../../auth/hooks/use-me.js";

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileRequest) => updateProfile({ data: input }),
    onSuccess: (result: MeResponse) => {
      queryClient.setQueryData(meQueryOptions.queryKey, result);
    },
  });
}
