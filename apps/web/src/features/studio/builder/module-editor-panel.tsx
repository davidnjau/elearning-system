import type { BuilderModule } from "../builder-state.js";

import { PrerequisitesPanel } from "./prerequisites-panel.js";
import { QuickAddLessonTiles } from "./quick-add-lesson.js";

export function ModuleEditorPanel({
  modules,
  moduleIndex,
  courseModule,
  onChange,
  onAddLesson,
}: {
  modules: BuilderModule[];
  moduleIndex: number;
  courseModule: BuilderModule;
  onChange: (courseModule: BuilderModule) => void;
  onAddLesson: (lesson: BuilderModule["lessons"][number]) => void;
}) {
  const isFirstModule = moduleIndex === 0;
  const previousModule = modules[moduleIndex - 1];
  const previousModuleLabel = previousModule
    ? previousModule.title.trim() || `Module ${String(moduleIndex)}`
    : null;

  return (
    <div className="builder-editor-panel">
      <span className="eyebrow">Module {moduleIndex + 1}</span>

      <label className="builder-field builder-lesson-title-field">
        Provide your module title
        <input
          className="builder-title-input"
          value={courseModule.title}
          onChange={(event) => {
            onChange({ ...courseModule, title: event.target.value });
          }}
          placeholder={`Module ${String(moduleIndex + 1)}`}
        />
      </label>

      <label className="builder-field">
        What learners will achieve
        <textarea
          rows={3}
          value={courseModule.summary ?? ""}
          onChange={(event) => {
            onChange({ ...courseModule, summary: event.target.value || null });
          }}
          placeholder="A short summary shown to learners in the course outline."
        />
      </label>

      <PrerequisitesPanel
        title="Unlock rules"
        gates={courseModule.gates}
        onChange={(gates) => {
          onChange({ ...courseModule, gates });
        }}
        showPreviousComplete={!isFirstModule}
        showQuizPass={!isFirstModule}
        previousCompleteLabel={
          previousModuleLabel
            ? `Complete "${previousModuleLabel}" first`
            : "Previous module complete"
        }
        quizPassLabel="Pass the previous module's quizzes"
        firstItemMessage="This is the first module, so there is nothing earlier to require."
      />

      {courseModule.lessons.length === 0 && (
        <>
          <span className="eyebrow">Add the first lesson</span>
          <QuickAddLessonTiles onAdd={onAddLesson} />
        </>
      )}
    </div>
  );
}
