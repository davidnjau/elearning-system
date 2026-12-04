import { useState } from "react";

import type { BuilderModule } from "../builder-state.js";
import { allProblems, flattenLessons } from "../domain/builder-rules.js";

import { CurriculumTree, type TreeSelection } from "./curriculum-tree.js";
import { LessonEditorPanel } from "./lesson-editor-panel.js";
import { ModuleEditorPanel } from "./module-editor-panel.js";
import { PrerequisitesPanel } from "./prerequisites-panel.js";
import { PropertiesPanel } from "./properties-panel.js";
import { ValidationAlert } from "./validation-alert.js";

export function CurriculumEditor({
  modules,
  onChange,
}: {
  modules: BuilderModule[];
  onChange: (modules: BuilderModule[]) => void;
}) {
  const [selected, setSelected] = useState<TreeSelection | null>(
    modules[0]?.id ? { moduleId: modules[0].id, lessonId: modules[0].lessons[0]?.id } : null,
  );

  const issues = allProblems(modules);

  const moduleIndex = modules.findIndex((courseModule) => courseModule.id === selected?.moduleId);
  const courseModule = moduleIndex >= 0 ? modules[moduleIndex] : undefined;
  const lessonIndex =
    courseModule?.lessons.findIndex((lesson) => lesson.id === selected?.lessonId) ?? -1;
  const lesson = lessonIndex >= 0 ? courseModule?.lessons[lessonIndex] : undefined;

  const flattened = flattenLessons(modules);
  const absoluteLessonIndex = lesson?.id
    ? flattened.findIndex((item) => item.lesson.id === lesson.id)
    : -1;
  const isFirstLessonOverall = absoluteLessonIndex === 0;
  const isFirstLessonOfModule = lessonIndex === 0 && moduleIndex > 0;

  function updateModule(index: number, next: BuilderModule) {
    onChange(modules.map((item, i) => (i === index ? next : item)));
  }

  function updateLesson(mIndex: number, lIndex: number, next: BuilderModule["lessons"][number]) {
    const target = modules[mIndex];
    if (!target) return;
    updateModule(mIndex, {
      ...target,
      lessons: target.lessons.map((item, i) => (i === lIndex ? next : item)),
    });
  }

  return (
    <div>
      <ValidationAlert issues={issues} />
      <div className="builder-3pane">
        <CurriculumTree
          modules={modules}
          selected={selected}
          onSelect={setSelected}
          onChange={onChange}
        />

        <div className="builder-center-column">
          {lesson && courseModule ? (
            <LessonEditorPanel
              moduleIndex={moduleIndex}
              lessonIndex={lessonIndex}
              lesson={lesson}
              onChange={(next) => {
                updateLesson(moduleIndex, lessonIndex, next);
              }}
            />
          ) : courseModule ? (
            <ModuleEditorPanel
              modules={modules}
              moduleIndex={moduleIndex}
              courseModule={courseModule}
              onChange={(next) => {
                updateModule(moduleIndex, next);
              }}
              onAddLesson={(newLesson) => {
                updateModule(moduleIndex, {
                  ...courseModule,
                  lessons: [...courseModule.lessons, newLesson],
                });
                if (newLesson.id)
                  setSelected({ moduleId: courseModule.id ?? "", lessonId: newLesson.id });
              }}
            />
          ) : (
            <p className="feature-note">Select a module or lesson to edit it.</p>
          )}
        </div>

        <aside className="builder-right-column">
          {lesson && courseModule ? (
            <>
              <PropertiesPanel
                lesson={lesson}
                onChange={(next) => {
                  updateLesson(moduleIndex, lessonIndex, next);
                }}
              />
              <PrerequisitesPanel
                gates={lesson.gates}
                onChange={(gates) => {
                  updateLesson(moduleIndex, lessonIndex, { ...lesson, gates });
                }}
                showPreviousComplete={!isFirstLessonOverall}
                showQuizPass={!isFirstLessonOverall}
                previousCompleteLabel={
                  isFirstLessonOfModule ? "Previous module completed" : "Previous lesson completed"
                }
                quizPassLabel="Pass the previous quiz"
                firstItemMessage="This is the first lesson, so there is no earlier lesson or quiz to require."
              />
            </>
          ) : (
            <>
              <section className="builder-side-panel" aria-label="Properties">
                <span className="eyebrow">Properties</span>
                <p className="feature-note">Select a lesson to edit its completion rules.</p>
              </section>
              <section className="builder-side-panel" aria-label="Prerequisites">
                <span className="eyebrow">Prerequisites</span>
                <p className="feature-note">Prerequisites appear when a lesson is selected.</p>
              </section>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
