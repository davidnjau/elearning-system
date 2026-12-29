import type { UpdatePlatformSettingsRequest } from "@centop/contracts";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { fetchPlatformSettings, updatePlatformSettings } from "../../../lib/api-client.js";

export const platformSettingsQueryOptions = queryOptions({
  queryKey: ["platform-settings"],
  queryFn: () => fetchPlatformSettings(),
});

export function usePlatformSettings() {
  return useSuspenseQuery(platformSettingsQueryOptions);
}

export function useUpdatePlatformSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdatePlatformSettingsRequest) => updatePlatformSettings({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: platformSettingsQueryOptions.queryKey });
    },
  });
}
