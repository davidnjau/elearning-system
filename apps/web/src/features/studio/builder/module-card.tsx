import { Pencil } from "lucide-react";
import { useState } from "react";

import {
  moveItem,
  totalDurationMinutes,
  totalLessonCount,
  type BuilderModule,
} from "../builder-state.js";
import { duplicateLesson, gateChips } from "../domain/builder-rules.js";

import { LessonRow } from "./lesson-row.js";
import { ModuleSheet } from "./module-sheet.js";
import { QuickAddLesson } from "./quick-add-lesson.js";
import { RowMenu } from "./row-menu.js";

export function ModuleCard({
  modules,
  moduleIndex,
  disableUp,
  disableDown,
  disableRemove,
  onChange,
  onReplaceModules,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
}: {
  modules: BuilderModule[];
  moduleIndex: number;
  disableUp: boolean;
  disableDown: boolean;
  disableRemove: boolean;
  onChange: (courseModule: BuilderModule) => void;
  onReplaceModules: (modules: BuilderModule[]) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const courseModule = modules[moduleIndex];
  if (!courseModule) return null;

  const label = courseModule.title.trim() || `Module ${String(moduleIndex + 1)}`;
  const chips = gateChips(modules, courseModule.gates);
  const miniTitle = `MODULE ${String(moduleIndex + 1)} · ${String(totalLessonCount([courseModule]))} LESSONS · ${String(totalDurationMinutes([courseModule]))} MIN`;

  const updateLesson = (lessonIndex: number, lesson: BuilderModule["lessons"][number]) => {
    onChange({
      ...courseModule,
      lessons: courseModule.lessons.map((item, i) => (i === lessonIndex ? lesson : item)),
    });
  };

  return (
    <section className="builder-module" aria-label={label}>
      <div className="builder-module-topline">
        <span className="eyebrow">{miniTitle}</span>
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

      <p style={{ fontWeight: 700, fontSize: 16, margin: "4px 0 0" }}>{label}</p>

      {chips.length > 0 && (
        <div className="builder-rule-summary">
          <div className="builder-rule-chips">
            {chips.map((chip, index) => (
              <span className="builder-rule-chip" key={index}>
                {chip}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="builder-lesson-list">
        {courseModule.lessons.map((lesson, lessonIndex) => (
          <LessonRow
            key={lesson.id ?? lessonIndex}
            modules={modules}
            moduleId={courseModule.id ?? ""}
            moduleIndex={moduleIndex}
            lessonIndex={lessonIndex}
            lesson={lesson}
            disableUp={lessonIndex === 0}
            disableDown={lessonIndex === courseModule.lessons.length - 1}
            disableRemove={courseModule.lessons.length === 1}
            onChange={(updated) => {
              updateLesson(lessonIndex, updated);
            }}
            onMoveUp={() => {
              onChange({
                ...courseModule,
                lessons: moveItem(courseModule.lessons, lessonIndex, lessonIndex - 1),
              });
            }}
            onMoveDown={() => {
              onChange({
                ...courseModule,
                lessons: moveItem(courseModule.lessons, lessonIndex, lessonIndex + 1),
              });
            }}
            onDuplicate={() => {
              const lessonId = lesson.id;
              const moduleId = courseModule.id;
              if (!lessonId || !moduleId) return;
              onReplaceModules(duplicateLesson(modules, moduleId, lessonId));
            }}
            onRemove={() => {
              onChange({
                ...courseModule,
                lessons: courseModule.lessons.filter((_, i) => i !== lessonIndex),
              });
            }}
          />
        ))}
      </div>

      <QuickAddLesson
        onAdd={(lesson) => {
          onChange({ ...courseModule, lessons: [...courseModule.lessons, lesson] });
        }}
      />

      <ModuleSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        modules={modules}
        moduleIndex={moduleIndex}
        courseModule={courseModule}
        onChange={onChange}
      />
    </section>
  );
}
