import { useMutation } from "@tanstack/react-query";

import { startQuizAttempt, submitQuizAttempt } from "../../../lib/api-client.js";

export function useStartQuizAttempt() {
  return useMutation({
    mutationFn: (quizId: string) => startQuizAttempt({ data: quizId }),
  });
}

export function useSubmitQuizAttempt() {
  return useMutation({
    mutationFn: (input: { attemptId: string; answers: Record<string, string[]> }) =>
      submitQuizAttempt({ data: input }),
  });
}
