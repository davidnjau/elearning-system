import { z } from "zod";

export const QuestionTypeSchema = z.enum(["SINGLE", "MULTI", "TRUE_FALSE", "SHORT_TEXT"]);
export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const RevealAnswersSchema = z.enum([
  "NEVER",
  "AFTER_PASS",
  "AFTER_EACH_ATTEMPT",
  "AFTER_FINAL_ATTEMPT",
]);
export type RevealAnswers = z.infer<typeof RevealAnswersSchema>;

export const QuizOptionSchema = z.object({ id: z.string(), text: z.string() });
export type QuizOption = z.infer<typeof QuizOptionSchema>;

/// Instructor-authoring shape — carries `correct`. Never sent to a learner
/// mid-attempt; see QuizAttemptQuestionSchema below, which strips it.
export const QuestionInputSchema = z.object({
  id: z.string().optional(),
  position: z.number().int(),
  type: QuestionTypeSchema,
  prompt: z.string(),
  options: z.array(QuizOptionSchema),
  /// Option ids for SINGLE/MULTI/TRUE_FALSE; accepted-answer strings for SHORT_TEXT.
  correct: z.array(z.string()),
  points: z.number().int().min(1).default(1),
  explanation: z.string().nullable().optional(),
});

export type QuestionInput = z.infer<typeof QuestionInputSchema>;

export const QuizInputSchema = z.object({
  id: z.string().optional(),
  passMarkPct: z.number().int().min(1).max(100).default(70),
  maxAttempts: z.number().int().min(1).nullable().optional(),
  cooldownMinutes: z.number().int().min(0).default(0),
  timeLimitMinutes: z.number().int().min(1).nullable().optional(),
  shuffleQuestions: z.boolean().default(false),
  shuffleOptions: z.boolean().default(false),
  questionsPerAttempt: z.number().int().min(1).nullable().optional(),
  revealAnswers: RevealAnswersSchema.default("AFTER_PASS"),
  questions: z.array(QuestionInputSchema),
});

export type QuizInput = z.infer<typeof QuizInputSchema>;

/// Learner-facing question shape during an active attempt — no `correct`,
/// no `explanation` (never sent before submission).
export const QuizAttemptQuestionSchema = z.object({
  id: z.string(),
  type: QuestionTypeSchema,
  prompt: z.string(),
  options: z.array(QuizOptionSchema),
  points: z.number().int(),
});

export const StartQuizAttemptResponseSchema = z.object({
  attemptId: z.string(),
  attemptNo: z.number().int(),
  questions: z.array(QuizAttemptQuestionSchema),
  expiresAt: z.iso.datetime().nullable(),
  passMarkPct: z.number().int(),
});

export type StartQuizAttemptResponse = z.infer<typeof StartQuizAttemptResponseSchema>;

export const SubmitQuizAttemptRequestSchema = z.object({
  /// questionId -> selected option id(s): 1 entry for SINGLE/TRUE_FALSE, N
  /// entries for MULTI, or a single free-text entry for SHORT_TEXT.
  answers: z.record(z.string(), z.array(z.string())),
});

export type SubmitQuizAttemptRequest = z.infer<typeof SubmitQuizAttemptRequestSchema>;

export const SubmitQuizAttemptResponseSchema = z.object({
  scorePct: z.number().int(),
  passed: z.boolean(),
  attemptsLeft: z.number().int().nullable(),
  nextAttemptAt: z.iso.datetime().nullable(),
  /// Present only when revealAnswers allows it for this attempt.
  answerKey: z
    .array(
      z.object({
        questionId: z.string(),
        correct: z.array(z.string()),
        explanation: z.string().nullable(),
      }),
    )
    .nullable(),
});

export type SubmitQuizAttemptResponse = z.infer<typeof SubmitQuizAttemptResponseSchema>;
