import { Button, Checkbox } from "@centop/ui";
import { Plus, Trash2 } from "lucide-react";

import type { BuilderQuiz } from "../builder-state.js";
import { createDefaultQuiz } from "../builder-state.js";
import { NumericInput } from "../components/numeric-input.js";

type Question = BuilderQuiz["questions"][number];

const QUESTION_TYPES: { value: Question["type"]; label: string }[] = [
  { value: "SINGLE", label: "Single choice" },
  { value: "MULTI", label: "Multiple choice" },
  { value: "TRUE_FALSE", label: "True / False" },
  { value: "SHORT_TEXT", label: "Short text" },
];

function createOption(index: number): { id: string; text: string } {
  return { id: crypto.randomUUID(), text: `Option ${String(index + 1)}` };
}

function createQuestion(): Question {
  const options = [createOption(0), createOption(1)];
  return {
    id: crypto.randomUUID(),
    position: 0,
    type: "SINGLE",
    prompt: "",
    options,
    correct: [options[0]?.id ?? ""],
    points: 1,
    explanation: null,
  };
}

function normalizeCorrect(question: Question, nextType: Question["type"]): string[] {
  if (nextType === "TRUE_FALSE") return [];
  if (nextType === "SHORT_TEXT") return [];
  if (nextType === "MULTI") return question.correct;
  return question.correct.slice(0, 1);
}

export function QuizQuestionsInline({
  quiz,
  ariaLabelPrefix,
  onChange,
}: {
  quiz: BuilderQuiz | null;
  ariaLabelPrefix: string;
  onChange: (quiz: BuilderQuiz) => void;
}) {
  const safeQuiz = quiz ?? createDefaultQuiz();

  function updateQuestion(index: number, patch: Partial<Question>) {
    onChange({
      ...safeQuiz,
      questions: safeQuiz.questions.map((question, i) =>
        i === index ? { ...question, ...patch } : question,
      ),
    });
  }

  return (
    <div className="quiz-builder">
      <div className="quiz-builder-heading">
        <div>
          <strong>Questions ({safeQuiz.questions.length})</strong>
          <p>
            Every question needs at least 2 options (for single/multiple choice) and a correct
            answer.
          </p>
        </div>
      </div>

      {safeQuiz.questions.map((question, questionIndex) => (
        <article className="quiz-question" key={question.id ?? questionIndex}>
          <div className="quiz-question-topline">
            <span>Question {questionIndex + 1}</span>
            <button
              type="button"
              aria-label={`Remove question ${String(questionIndex + 1)}`}
              title="Remove question"
              onClick={() => {
                onChange({
                  ...safeQuiz,
                  questions: safeQuiz.questions.filter((_, i) => i !== questionIndex),
                });
              }}
            >
              <Trash2 size={15} />
            </button>
          </div>

          <label className="builder-field">
            Prompt
            <input
              aria-label={`${ariaLabelPrefix} — question ${String(questionIndex + 1)} prompt`}
              value={question.prompt}
              onChange={(event) => {
                updateQuestion(questionIndex, { prompt: event.target.value });
              }}
            />
          </label>

          <label className="builder-field">
            Type
            <select
              className="builder-select"
              value={question.type}
              onChange={(event) => {
                const nextType = event.target.value as Question["type"];
                updateQuestion(questionIndex, {
                  type: nextType,
                  correct: normalizeCorrect(question, nextType),
                });
              }}
            >
              {QUESTION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          {question.type === "SHORT_TEXT" ? (
            <label className="builder-field">
              Accepted answers (comma separated)
              <input
                value={question.correct.join(", ")}
                onChange={(event) => {
                  updateQuestion(questionIndex, {
                    correct: event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter((value) => value.length > 0),
                  });
                }}
              />
            </label>
          ) : question.type === "TRUE_FALSE" ? (
            <div className="quiz-options">
              {["true", "false"].map((value) => (
                <label className="quiz-option" key={value}>
                  <input
                    type="radio"
                    name={`${question.id ?? String(questionIndex)}-answer`}
                    checked={question.correct[0] === value}
                    onChange={() => {
                      updateQuestion(questionIndex, { correct: [value] });
                    }}
                  />
                  <span style={{ textTransform: "capitalize" }}>{value}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="quiz-options">
              {question.options.map((option, optionIndex) => (
                <div className="quiz-option" key={option.id}>
                  {question.type === "MULTI" ? (
                    <Checkbox
                      checked={question.correct.includes(option.id)}
                      onCheckedChange={(checked) => {
                        updateQuestion(questionIndex, {
                          correct: checked
                            ? [...question.correct, option.id]
                            : question.correct.filter((id) => id !== option.id),
                        });
                      }}
                    />
                  ) : (
                    <input
                      type="radio"
                      name={`${question.id ?? String(questionIndex)}-answer`}
                      checked={question.correct[0] === option.id}
                      onChange={() => {
                        updateQuestion(questionIndex, { correct: [option.id] });
                      }}
                    />
                  )}
                  <input
                    aria-label={`Question ${String(questionIndex + 1)} option ${String(optionIndex + 1)}`}
                    value={option.text}
                    onChange={(event) => {
                      updateQuestion(questionIndex, {
                        options: question.options.map((o, i) =>
                          i === optionIndex ? { ...o, text: event.target.value } : o,
                        ),
                      });
                    }}
                  />
                  <button
                    type="button"
                    aria-label={`Remove option ${String(optionIndex + 1)}`}
                    title="Remove option"
                    disabled={question.options.length <= 2}
                    onClick={() => {
                      updateQuestion(questionIndex, {
                        options: question.options.filter((_, i) => i !== optionIndex),
                        correct: question.correct.filter((id) => id !== option.id),
                      });
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  updateQuestion(questionIndex, {
                    options: [...question.options, createOption(question.options.length)],
                  });
                }}
              >
                <Plus size={13} /> Add option
              </Button>
            </div>
          )}

          <div className="builder-lesson-fields">
            <label className="builder-field builder-duration">
              Points
              <NumericInput
                ariaLabel={`Question ${String(questionIndex + 1)} points`}
                value={question.points}
                min={1}
                onChange={(value) => {
                  updateQuestion(questionIndex, { points: value ?? 1 });
                }}
              />
            </label>
            <label className="builder-field builder-lesson-title">
              Explanation (optional)
              <input
                value={question.explanation ?? ""}
                onChange={(event) => {
                  updateQuestion(questionIndex, { explanation: event.target.value || null });
                }}
              />
            </label>
          </div>
        </article>
      ))}

      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          onChange({ ...safeQuiz, questions: [...safeQuiz.questions, createQuestion()] });
        }}
      >
        <Plus size={14} /> Add question
      </Button>
    </div>
  );
}
