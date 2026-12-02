import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeLesson, saveLessonNote } from "../../../lib/api-client.js";

import { courseOutlineQueryOptions } from "./use-course-outline.js";

export function useCompleteLesson(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (lessonId: string) => completeLesson({ data: lessonId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: courseOutlineQueryOptions(slug).queryKey });
    },
  });
}

export function useSaveLessonNote() {
  return useMutation({
    mutationFn: (input: { lessonId: string; note: string }) => saveLessonNote({ data: input }),
  });
}
