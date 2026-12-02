import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { logoutUser } from "../../../lib/api-client.js";

import { meQueryOptions } from "./use-me.js";

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return function signOut() {
    void logoutUser().finally(() => {
      queryClient.setQueryData(meQueryOptions.queryKey, null);
      void navigate({ to: "/" });
    });
  };
}
