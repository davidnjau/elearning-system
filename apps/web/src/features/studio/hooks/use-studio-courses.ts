import type { StudioCourseInput, StudioModule } from "@centop/contracts";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import {
  createStudioCourse,
  discardStudioCourse,
  fetchStudioCourse,
  fetchStudioCourses,
  publishStudioCourse,
  updateStudioCurriculum,
  updateStudioSettings,
} from "../../../lib/api-client.js";

export const studioCoursesQueryOptions = queryOptions({
  queryKey: ["studio", "courses"],
  queryFn: () => fetchStudioCourses(),
});

export function useStudioCourses() {
  return useSuspenseQuery(studioCoursesQueryOptions);
}

export function studioCourseQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["studio", "courses", id],
    queryFn: () => fetchStudioCourse({ data: id }),
  });
}

function useInvalidateStudioCourses() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: studioCoursesQueryOptions.queryKey });
}

export function useCreateDraft() {
  const invalidate = useInvalidateStudioCourses();
  return useMutation({
    mutationFn: (input: StudioCourseInput & { modules: StudioModule[] }) =>
      createStudioCourse({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateDraft() {
  const invalidate = useInvalidateStudioCourses();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      course: StudioCourseInput;
      modules: StudioModule[];
    }) => {
      await updateStudioSettings({ data: { id: input.id, ...input.course } });
      return updateStudioCurriculum({ data: { id: input.id, modules: input.modules } });
    },
    onSuccess: invalidate,
  });
}

export function usePublishDraft() {
  const invalidate = useInvalidateStudioCourses();
  return useMutation({
    mutationFn: (id: string) => publishStudioCourse({ data: id }),
    onSuccess: invalidate,
  });
}

export function useDiscardDraft() {
  const invalidate = useInvalidateStudioCourses();
  return useMutation({
    mutationFn: (id: string) => discardStudioCourse({ data: id }),
    onSuccess: invalidate,
  });
}
