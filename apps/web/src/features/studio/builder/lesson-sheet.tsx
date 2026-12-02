import { Checkbox, Sheet, SheetContent, SheetHeader, SheetTitle } from "@centop/ui";

import type { BuilderLesson, BuilderLessonType, BuilderModule } from "../builder-state.js";
import { createDefaultQuiz } from "../builder-state.js";
import { NumericInput } from "../components/numeric-input.js";

import { UnlockRuleSection } from "./unlock-rule-section.js";

const LESSON_TYPES: { value: BuilderLessonType; label: string }[] = [
  { value: "VIDEO", label: "Video" },
  { value: "READING", label: "Reading" },
  { value: "ASSIGNMENT", label: "Activity" },
  { value: "QUIZ", label: "Quiz" },
];

const REVEAL_OPTIONS: {
  value: NonNullable<BuilderLesson["quiz"]>["revealAnswers"];
  label: string;
}[] = [
  { value: "NEVER", label: "Never" },
  { value: "AFTER_PASS", label: "After passing" },
  { value: "AFTER_EACH_ATTEMPT", label: "After each attempt" },
  { value: "AFTER_FINAL_ATTEMPT", label: "After the final attempt" },
];

export function LessonSheet({
  open,
  onOpenChange,
  modules,
  moduleId,
  moduleIndex,
  lessonIndex,
  lesson,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modules: BuilderModule[];
  moduleId: string;
  moduleIndex: number;
  lessonIndex: number;
  lesson: BuilderLesson;
  onChange: (lesson: BuilderLesson) => void;
}) {
  const quiz = lesson.quiz ?? createDefaultQuiz();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            Lesson {moduleIndex + 1}.{lessonIndex + 1} · Edit details
          </SheetTitle>
        </SheetHeader>

        <div className="unlock-rule-form" style={{ marginTop: 20 }}>
          <span className="eyebrow">Basics</span>
          <label className="builder-field">
            Title
            <input
              value={lesson.title}
              onChange={(event) => {
                onChange({ ...lesson, title: event.target.value });
              }}
              placeholder={`Lesson ${String(lessonIndex + 1)}`}
            />
          </label>
          <div className="builder-lesson-fields">
            <label className="builder-field">
              Type
              <select
                className="builder-select"
                value={lesson.type}
                onChange={(event) => {
                  const nextType = event.target.value as BuilderLessonType;
                  onChange({
                    ...lesson,
                    type: nextType,
                    quiz: nextType === "QUIZ" ? (lesson.quiz ?? createDefaultQuiz()) : null,
                  });
                }}
              >
                {LESSON_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="builder-field builder-duration">
              Minutes
              <NumericInput
                value={lesson.durationMinutes}
                min={1}
                onChange={(value) => {
                  onChange({ ...lesson, durationMinutes: value ?? 1 });
                }}
              />
            </label>
          </div>
          <label className="unlock-check">
            <Checkbox
              checked={lesson.isRequired}
              onCheckedChange={(checked) => {
                onChange({ ...lesson, isRequired: Boolean(checked) });
              }}
            />
            Required for completion
          </label>
          <label className="unlock-check">
            <Checkbox
              checked={lesson.isPreview}
              onCheckedChange={(checked) => {
                onChange({ ...lesson, isPreview: Boolean(checked) });
              }}
            />
            Free preview (open to everyone, even signed out)
          </label>

          {lesson.type !== "QUIZ" && (
            <>
              <span className="eyebrow">Content</span>
              <label className="builder-field">
                Lesson body
                <textarea
                  rows={6}
                  value={lesson.content}
                  onChange={(event) => {
                    onChange({ ...lesson, content: event.target.value });
                  }}
                  placeholder="What should learners read, watch, or do here?"
                />
              </label>
            </>
          )}

          {lesson.type === "QUIZ" && (
            <>
              <span className="eyebrow">Quiz settings</span>
              <div className="builder-lesson-fields">
                <label className="builder-field">
                  Pass mark %
                  <NumericInput
                    value={quiz.passMarkPct}
                    min={1}
                    max={100}
                    onChange={(value) => {
                      onChange({ ...lesson, quiz: { ...quiz, passMarkPct: value ?? 70 } });
                    }}
                  />
                </label>
                <label className="builder-field">
                  Max attempts
                  <NumericInput
                    value={quiz.maxAttempts ?? null}
                    min={1}
                    allowNull
                    placeholder="Unlimited"
                    onChange={(value) => {
                      onChange({ ...lesson, quiz: { ...quiz, maxAttempts: value } });
                    }}
                  />
                </label>
              </div>
              <div className="builder-lesson-fields">
                <label className="builder-field">
                  Cooldown (minutes)
                  <NumericInput
                    value={quiz.cooldownMinutes}
                    min={0}
                    onChange={(value) => {
                      onChange({ ...lesson, quiz: { ...quiz, cooldownMinutes: value ?? 0 } });
                    }}
                  />
                </label>
                <label className="builder-field">
                  Time limit (minutes)
                  <NumericInput
                    value={quiz.timeLimitMinutes ?? null}
                    min={1}
                    allowNull
                    placeholder="No limit"
                    onChange={(value) => {
                      onChange({ ...lesson, quiz: { ...quiz, timeLimitMinutes: value } });
                    }}
                  />
                </label>
              </div>
              <label className="unlock-check">
                <Checkbox
                  checked={quiz.shuffleQuestions}
                  onCheckedChange={(checked) => {
                    onChange({ ...lesson, quiz: { ...quiz, shuffleQuestions: Boolean(checked) } });
                  }}
                />
                Shuffle questions
              </label>
              <label className="unlock-check">
                <Checkbox
                  checked={quiz.shuffleOptions}
                  onCheckedChange={(checked) => {
                    onChange({ ...lesson, quiz: { ...quiz, shuffleOptions: Boolean(checked) } });
                  }}
                />
                Shuffle answer options
              </label>
              <label className="builder-field">
                Reveal answers
                <select
                  className="builder-select"
                  value={quiz.revealAnswers}
                  onChange={(event) => {
                    onChange({
                      ...lesson,
                      quiz: {
                        ...quiz,
                        revealAnswers: event.target
                          .value as (typeof REVEAL_OPTIONS)[number]["value"],
                      },
                    });
                  }}
                >
                  {REVEAL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <span className="eyebrow">Unlock rule</span>
          <UnlockRuleSection
            modules={modules}
            target={{ moduleId, lessonId: lesson.id }}
            gates={lesson.gates}
            onChange={(gates) => {
              onChange({ ...lesson, gates });
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
