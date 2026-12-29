import type { StartQuizAttemptResponse, SubmitQuizAttemptResponse } from "@centop/contracts";
import { Button } from "@centop/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { courseOutlineQueryOptions } from "../hooks/use-course-outline.js";
import { useStartQuizAttempt, useSubmitQuizAttempt } from "../hooks/use-quiz-attempt.js";

type Stage = "idle" | "active" | "result";
type AttemptQuestion = StartQuizAttemptResponse["questions"][number];

function QuestionField({
  question,
  answer,
  onChange,
}: {
  question: AttemptQuestion;
  answer: string[];
  onChange: (value: string[]) => void;
}) {
  if (question.type === "SHORT_TEXT") {
    return (
      <input
        aria-label={question.prompt}
        value={answer[0] ?? ""}
        onChange={(event) => {
          onChange([event.target.value]);
        }}
      />
    );
  }

  if (question.type === "TRUE_FALSE") {
    return (
      <div className="quiz-options">
        {["true", "false"].map((value) => (
          <label className="quiz-option" key={value}>
            <input
              type="radio"
              name={question.id}
              checked={answer[0] === value}
              onChange={() => {
                onChange([value]);
              }}
            />
            <span style={{ textTransform: "capitalize" }}>{value}</span>
          </label>
        ))}
      </div>
    );
  }

  return (
    <div className="quiz-options">
      {question.options.map((option) => (
        <label className="quiz-option" key={option.id}>
          <input
            type={question.type === "MULTI" ? "checkbox" : "radio"}
            name={question.id}
            checked={answer.includes(option.id)}
            onChange={(event) => {
              if (question.type === "MULTI") {
                onChange(
                  event.target.checked
                    ? [...answer, option.id]
                    : answer.filter((id) => id !== option.id),
                );
              } else {
                onChange([option.id]);
              }
            }}
          />
          <span>{option.text}</span>
        </label>
      ))}
    </div>
  );
}

export function QuizPlayer({ quizId, courseSlug }: { quizId: string; courseSlug: string }) {
  const queryClient = useQueryClient();
  const startAttempt = useStartQuizAttempt();
  const submitAttempt = useSubmitQuizAttempt();
  const [stage, setStage] = useState<Stage>("idle");
  const [attempt, setAttempt] = useState<StartQuizAttemptResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<SubmitQuizAttemptResponse | null>(null);

  function handleStart() {
    startAttempt.mutate(quizId, {
      onSuccess: (data) => {
        setAttempt(data);
        setAnswers({});
        setResult(null);
        setStage("active");
      },
    });
  }

  function handleSubmit() {
    if (!attempt) return;
    submitAttempt.mutate(
      { attemptId: attempt.attemptId, answers },
      {
        onSuccess: (data) => {
          setResult(data);
          setStage("result");
          if (data.passed) {
            void queryClient.invalidateQueries({
              queryKey: courseOutlineQueryOptions(courseSlug).queryKey,
            });
          }
        },
      },
    );
  }

  if (stage === "idle") {
    return (
      <div className="quiz-builder">
        <p>Answer every question, then submit to see your score.</p>
        <Button disabled={startAttempt.isPending} onClick={handleStart}>
          {startAttempt.isPending ? "Starting…" : "Start quiz"}
        </Button>
        {startAttempt.isError && <p className="builder-rule-error">{startAttempt.error.message}</p>}
      </div>
    );
  }

  if (stage === "active" && attempt) {
    return (
      <div className="quiz-builder">
        <span className="eyebrow">Pass mark {attempt.passMarkPct}%</span>
        {attempt.questions.map((question, index) => (
          <article className="quiz-question" key={question.id}>
            <div className="quiz-question-topline">
              <span>Question {index + 1}</span>
            </div>
            <p>{question.prompt}</p>
            <QuestionField
              question={question}
              answer={answers[question.id] ?? []}
              onChange={(value) => {
                setAnswers((prev) => ({ ...prev, [question.id]: value }));
              }}
            />
          </article>
        ))}
        <Button disabled={submitAttempt.isPending} onClick={handleSubmit}>
          {submitAttempt.isPending ? "Submitting…" : "Submit answers"}
        </Button>
        {submitAttempt.isError && (
          <p className="builder-rule-error">{submitAttempt.error.message}</p>
        )}
      </div>
    );
  }

  if (stage === "result" && result) {
    const canRetry = !result.passed && (result.attemptsLeft === null || result.attemptsLeft > 0);
    return (
      <div className="quiz-builder">
        <h3>{result.passed ? "You passed!" : "Not quite there yet"}</h3>
        <p>Score: {result.scorePct}%</p>
        {result.attemptsLeft !== null && <p>{result.attemptsLeft} attempt(s) left</p>}
        {result.nextAttemptAt && (
          <p>You can try again after {new Date(result.nextAttemptAt).toLocaleString()}</p>
        )}
        {canRetry && (
          <Button
            onClick={() => {
              setStage("idle");
            }}
          >
            Try again
          </Button>
        )}
        {result.answerKey && (
          <div>
            <strong>Answer key</strong>
            <ul className="lesson-lock-reasons">
              {result.answerKey.map((entry) => {
                const question = attempt?.questions.find((item) => item.id === entry.questionId);
                const correctText = entry.correct
                  .map(
                    (value) =>
                      question?.options.find((option) => option.id === value)?.text ?? value,
                  )
                  .join(", ");
                return (
                  <li key={entry.questionId}>
                    {question && <strong>{question.prompt}</strong>}
                    <br />
                    Correct answer: {correctText}
                    {entry.explanation && <> — {entry.explanation}</>}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return null;
}
