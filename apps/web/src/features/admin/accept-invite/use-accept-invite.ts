import type { AcceptInviteRequest } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { acceptInstructorInvite } from "../../../lib/api-client.js";
import { meQueryOptions } from "../../auth/hooks/use-me.js";

export function useAcceptInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { token: string } & AcceptInviteRequest) =>
      acceptInstructorInvite({ data: input }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryOptions.queryKey, user);
    },
  });
}
