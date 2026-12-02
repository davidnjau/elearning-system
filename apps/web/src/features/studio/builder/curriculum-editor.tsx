import { createDefaultModule, moveItem, type BuilderModule } from "../builder-state.js";
import { allProblems, duplicateModule } from "../domain/builder-rules.js";

import { BuilderFooter } from "./builder-footer.js";
import { ModuleCard } from "./module-card.js";
import { ValidationAlert } from "./validation-alert.js";

const CERTIFICATE_LABEL: Record<"AUTO" | "INSTRUCTOR_APPROVAL" | "NONE", string> = {
  AUTO: "Certificate: automatic",
  INSTRUCTOR_APPROVAL: "Certificate: your approval",
  NONE: "No certificate",
};

export function CurriculumEditor({
  modules,
  certificateMode,
  onChange,
}: {
  modules: BuilderModule[];
  certificateMode: "AUTO" | "INSTRUCTOR_APPROVAL" | "NONE";
  onChange: (modules: BuilderModule[]) => void;
}) {
  const issues = allProblems(modules);

  function updateModule(index: number, courseModule: BuilderModule) {
    onChange(modules.map((item, i) => (i === index ? courseModule : item)));
  }

  return (
    <div>
      <ValidationAlert issues={issues} />
      <div className="builder-modules">
        {modules.map((courseModule, moduleIndex) => (
          <ModuleCard
            key={courseModule.id ?? moduleIndex}
            modules={modules}
            moduleIndex={moduleIndex}
            disableUp={moduleIndex === 0}
            disableDown={moduleIndex === modules.length - 1}
            disableRemove={modules.length === 1}
            onChange={(updated) => {
              updateModule(moduleIndex, updated);
            }}
            onReplaceModules={onChange}
            onMoveUp={() => {
              onChange(moveItem(modules, moduleIndex, moduleIndex - 1));
            }}
            onMoveDown={() => {
              onChange(moveItem(modules, moduleIndex, moduleIndex + 1));
            }}
            onDuplicate={() => {
              const moduleId = courseModule.id;
              if (!moduleId) return;
              onChange(duplicateModule(modules, moduleId));
            }}
            onRemove={() => {
              onChange(modules.filter((_, i) => i !== moduleIndex));
            }}
          />
        ))}
      </div>

      <BuilderFooter
        modules={modules}
        certificateLabel={CERTIFICATE_LABEL[certificateMode]}
        onAddModule={() => {
          onChange([...modules, createDefaultModule()]);
        }}
      />
    </div>
  );
}
