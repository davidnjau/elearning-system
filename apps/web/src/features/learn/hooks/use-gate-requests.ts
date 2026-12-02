import { useMutation, useQueryClient } from "@tanstack/react-query";

import { requestGateUnlock } from "../../../lib/api-client.js";

import { courseOutlineQueryOptions } from "./use-course-outline.js";

export function useRequestGateUnlock(courseSlug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { gateId: string; message?: string }) => requestGateUnlock({ data: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: courseOutlineQueryOptions(courseSlug).queryKey,
      });
    },
  });
}
