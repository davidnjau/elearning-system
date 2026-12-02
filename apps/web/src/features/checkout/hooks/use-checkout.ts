import { useMutation, useQueryClient } from "@tanstack/react-query";

import { enrollInCourse } from "../../../lib/api-client.js";
import { enrollmentStatusQueryOptions } from "../../course-detail/hooks/use-enrollment-status.js";

export function useConfirmEnrollment(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => enrollInCourse({ data: slug }),
    onSuccess: () => {
      queryClient.setQueryData(enrollmentStatusQueryOptions(slug).queryKey, true);
    },
  });
}
