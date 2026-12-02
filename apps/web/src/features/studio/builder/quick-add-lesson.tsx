import { Button } from "@centop/ui";
import { Plus } from "lucide-react";
import { useState } from "react";

import {
  createDefaultLesson,
  createDefaultQuiz,
  type BuilderLesson,
  type BuilderLessonType,
} from "../builder-state.js";

const LESSON_TYPES: { value: BuilderLessonType; label: string }[] = [
  { value: "VIDEO", label: "Video" },
  { value: "READING", label: "Reading" },
  { value: "ASSIGNMENT", label: "Activity" },
  { value: "QUIZ", label: "Quiz" },
];

export function QuickAddLesson({ onAdd }: { onAdd: (lesson: BuilderLesson) => void }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<BuilderLessonType>("VIDEO");

  function submit() {
    onAdd({
      ...createDefaultLesson(),
      title: title.trim(),
      type,
      quiz: type === "QUIZ" ? createDefaultQuiz() : null,
    });
    setTitle("");
    setType("VIDEO");
  }

  return (
    <div className="builder-lesson-fields">
      <label className="builder-field builder-lesson-title">
        Lesson title
        <input
          value={title}
          placeholder="Quick-add a lesson…"
          onChange={(event) => {
            setTitle(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && title.trim().length > 0) {
              event.preventDefault();
              submit();
            }
          }}
        />
      </label>
      <label className="builder-field">
        Type
        <select
          className="builder-select"
          value={type}
          onChange={(event) => {
            setType(event.target.value as BuilderLessonType);
          }}
        >
          {LESSON_TYPES.map((lessonType) => (
            <option key={lessonType.value} value={lessonType.value}>
              {lessonType.label}
            </option>
          ))}
        </select>
      </label>
      <Button variant="outline" disabled={title.trim().length === 0} onClick={submit}>
        <Plus size={14} /> Add
      </Button>
    </div>
  );
}
