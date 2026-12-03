import { Bold, Image, Italic, Link as LinkIcon, List, Video, Wrench } from "lucide-react";

import {
  activeContentOf,
  createDefaultQuiz,
  withActiveContent,
  type BuilderLesson,
  type BuilderLessonType,
} from "../builder-state.js";

import { QuizQuestionsInline } from "./quiz-questions-inline.js";

const CONTENT_TABS: { value: BuilderLessonType; label: string }[] = [
  { value: "VIDEO", label: "Video" },
  { value: "READING", label: "Article" },
  { value: "QUIZ", label: "Quiz" },
  { value: "ASSIGNMENT", label: "Practical Task" },
];

export function LessonEditorPanel({
  moduleIndex,
  lessonIndex,
  lesson,
  onChange,
}: {
  moduleIndex: number;
  lessonIndex: number;
  lesson: BuilderLesson;
  onChange: (lesson: BuilderLesson) => void;
}) {
  const label = lesson.title.trim() || `Lesson ${String(lessonIndex + 1)}`;

  return (
    <div className="builder-editor-panel">
      <nav className="builder-breadcrumb" aria-label="Breadcrumb">
        <span>Module {moduleIndex + 1}</span>
        <span aria-hidden="true">›</span>
        <span>
          Lesson {moduleIndex + 1}.{lessonIndex + 1}
        </span>
      </nav>

      <input
        className="builder-title-input"
        aria-label="Lesson title"
        value={lesson.title}
        onChange={(event) => {
          onChange({ ...lesson, title: event.target.value });
        }}
        placeholder={`Lesson ${String(lessonIndex + 1)}`}
      />

      <div className="content-type-tabs" role="tablist" aria-label="Lesson content type">
        {CONTENT_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={lesson.type === tab.value}
            className={lesson.type === tab.value ? "is-active" : undefined}
            onClick={() => {
              onChange({
                ...lesson,
                type: tab.value,
                quiz: tab.value === "QUIZ" ? (lesson.quiz ?? createDefaultQuiz()) : lesson.quiz,
              });
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {lesson.type === "VIDEO" && (
        <div className="content-panel">
          <div className="video-placeholder">
            <Video size={28} />
            <span>Video upload isn&apos;t wired up yet</span>
          </div>
          <label className="builder-field">
            Video notes
            <textarea
              rows={5}
              value={activeContentOf(lesson)}
              onChange={(event) => {
                onChange(withActiveContent(lesson, event.target.value));
              }}
              placeholder="What should learners watch or take away from this video?"
            />
          </label>
        </div>
      )}

      {lesson.type === "READING" && (
        <div className="content-panel">
          <div className="rich-text-toolbar" role="toolbar" aria-label="Formatting">
            <button type="button" aria-label="Bold" disabled>
              <Bold size={14} />
            </button>
            <button type="button" aria-label="Italic" disabled>
              <Italic size={14} />
            </button>
            <button type="button" aria-label="Bulleted list" disabled>
              <List size={14} />
            </button>
            <button type="button" aria-label="Link" disabled>
              <LinkIcon size={14} />
            </button>
            <button type="button" aria-label="Image" disabled>
              <Image size={14} />
            </button>
          </div>
          <textarea
            className="rich-text-body"
            rows={10}
            value={activeContentOf(lesson)}
            onChange={(event) => {
              onChange(withActiveContent(lesson, event.target.value));
            }}
            placeholder="Write the article learners will read."
          />
        </div>
      )}

      {lesson.type === "QUIZ" && (
        <div className="content-panel">
          <QuizQuestionsInline
            quiz={lesson.quiz}
            ariaLabelPrefix={label}
            onChange={(quiz) => {
              onChange({ ...lesson, quiz });
            }}
          />
        </div>
      )}

      {lesson.type === "ASSIGNMENT" && (
        <div className="content-panel">
          <span className="eyebrow">
            <Wrench size={14} /> Practical Task
          </span>
          <label className="builder-field">
            Task instructions
            <textarea
              rows={6}
              value={activeContentOf(lesson)}
              onChange={(event) => {
                onChange(withActiveContent(lesson, event.target.value));
              }}
              placeholder="Describe the task learners should complete."
            />
          </label>
        </div>
      )}
    </div>
  );
}
