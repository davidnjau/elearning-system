import { Button } from "@centop/ui";
import { ChevronDown, ChevronUp, Pencil } from "lucide-react";
import { useState } from "react";

import type { BuilderLesson, BuilderModule } from "../builder-state.js";
import { gateChips, lessonProblems } from "../domain/builder-rules.js";

import { LessonSheet } from "./lesson-sheet.js";
import { QuizQuestionsInline } from "./quiz-questions-inline.js";
import { RowMenu } from "./row-menu.js";

const TYPE_LABEL: Record<BuilderLesson["type"], string> = {
  VIDEO: "Video",
  READING: "Reading",
  ASSIGNMENT: "Activity",
  QUIZ: "Quiz",
};

export function LessonRow({
  modules,
  moduleId,
  moduleIndex,
  lessonIndex,
  lesson,
  disableUp,
  disableDown,
  disableRemove,
  onChange,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
}: {
  modules: BuilderModule[];
  moduleId: string;
  moduleIndex: number;
  lessonIndex: number;
  lesson: BuilderLesson;
  disableUp: boolean;
  disableDown: boolean;
  disableRemove: boolean;
  onChange: (lesson: BuilderLesson) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [quizExpanded, setQuizExpanded] = useState(true);
  const label = lesson.title.trim() || `Lesson ${String(lessonIndex + 1)}`;
  const chips = gateChips(modules, lesson.gates);
  const problems = lessonProblems(lesson);

  const miniTitle = [
    `LESSON ${String(moduleIndex + 1)}.${String(lessonIndex + 1)}`,
    TYPE_LABEL[lesson.type],
    `${String(lesson.durationMinutes)} MIN`,
    lesson.isPreview ? "FREE PREVIEW" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="builder-lesson">
      <div className="builder-lesson-heading">
        <span>{miniTitle}</span>
        <div className="builder-item-controls">
          <button
            type="button"
            aria-label={`Edit ${label}`}
            title="Edit"
            onClick={() => {
              setSheetOpen(true);
            }}
          >
            <Pencil size={14} />
          </button>
          <RowMenu
            label={label}
            disableUp={disableUp}
            disableDown={disableDown}
            disableRemove={disableRemove}
            onUnlockRule={() => {
              setSheetOpen(true);
            }}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            onDuplicate={onDuplicate}
            onRemove={onRemove}
          />
        </div>
      </div>

      <p style={{ fontWeight: 600, margin: "0 0 8px" }}>{lesson.title || label}</p>

      {(chips.length > 0 || problems.length > 0) && (
        <div className="builder-rule-summary">
          <div className="builder-rule-chips">
            {chips.map((chip, index) => (
              <span className="builder-rule-chip" key={index}>
                {chip}
              </span>
            ))}
            {problems.length > 0 && (
              <span className="builder-rule-chip" style={{ background: "var(--warning)" }}>
                Needs attention ({problems.length})
              </span>
            )}
          </div>
        </div>
      )}

      {lesson.type === "QUIZ" && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuizExpanded((prev) => !prev);
            }}
          >
            {quizExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {quizExpanded ? "Hide questions" : "Show questions"}
          </Button>
          {quizExpanded && (
            <QuizQuestionsInline
              quiz={lesson.quiz}
              ariaLabelPrefix={label}
              onChange={(quiz) => {
                onChange({ ...lesson, quiz });
              }}
            />
          )}
        </>
      )}

      <LessonSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        modules={modules}
        moduleId={moduleId}
        moduleIndex={moduleIndex}
        lessonIndex={lessonIndex}
        lesson={lesson}
        onChange={onChange}
      />
    </article>
  );
}
