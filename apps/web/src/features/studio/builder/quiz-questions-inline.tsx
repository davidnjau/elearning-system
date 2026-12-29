import { Button, Checkbox } from "@centop/ui";
import { Plus, Trash2 } from "lucide-react";

import { randomId } from "../../../lib/random-id.js";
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
  return { id: randomId(), text: `Option ${String(index + 1)}` };
}

function createQuestion(): Question {
  const options = [createOption(0), createOption(1)];
  return {
    id: randomId(),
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
  const totalWeight = safeQuiz.questions.reduce((sum, question) => sum + question.points, 0);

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
          <span className="eyebrow">Quiz</span>
          <strong>Questions</strong>
        </div>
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

      <div className="quiz-builder-meta">
        <label className="builder-field">
          Quiz passmark (%)
          <NumericInput
            ariaLabel="Quiz passmark percentage"
            value={safeQuiz.passMarkPct}
            min={1}
            max={100}
            onChange={(value) => {
              onChange({ ...safeQuiz, passMarkPct: value ?? 70 });
            }}
          />
        </label>
        <span className="quiz-builder-total-weight">
          Total weight <strong>{totalWeight}</strong>
        </span>
      </div>

      {safeQuiz.questions.map((question, questionIndex) => (
        <article className="quiz-question" key={question.id ?? questionIndex}>
          <div className="quiz-question-topline">
            <span className="quiz-question-badge">Q{questionIndex + 1}</span>
            <div className="quiz-question-type-pills" role="group" aria-label="Question type">
              {QUESTION_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  className={question.type === type.value ? "is-active" : undefined}
                  onClick={() => {
                    updateQuestion(questionIndex, {
                      type: type.value,
                      correct: normalizeCorrect(question, type.value),
                    });
                  }}
                >
                  {type.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="quiz-question-delete"
              onClick={() => {
                onChange({
                  ...safeQuiz,
                  questions: safeQuiz.questions.filter((_, i) => i !== questionIndex),
                });
              }}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>

          <label className="builder-field">
            Question weight
            <NumericInput
              ariaLabel={`Question ${String(questionIndex + 1)} weight`}
              value={question.points}
              min={1}
              onChange={(value) => {
                updateQuestion(questionIndex, { points: value ?? 1 });
              }}
            />
            <span className="quiz-question-weight-pct">
              {totalWeight > 0 ? Math.round((question.points / totalWeight) * 100) : 0}% of quiz
            </span>
          </label>

          <label className="builder-field">
            Question
            <textarea
              rows={2}
              aria-label={`${ariaLabelPrefix} — question ${String(questionIndex + 1)} prompt`}
              value={question.prompt}
              onChange={(event) => {
                updateQuestion(questionIndex, { prompt: event.target.value });
              }}
              placeholder="Write your question"
            />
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
              <div className="quiz-options-heading">
                <span className="eyebrow">Answers</span>
                <span className="feature-note">
                  Select the {question.type === "MULTI" ? "correct answers" : "one correct answer"}
                </span>
              </div>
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

          <label className="builder-field">
            Explanation (optional)
            <input
              value={question.explanation ?? ""}
              onChange={(event) => {
                updateQuestion(questionIndex, { explanation: event.target.value || null });
              }}
            />
          </label>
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
