import { Checkbox } from "@centop/ui";

import type { BuilderLesson } from "../builder-state.js";
import { DurationStepper } from "../components/duration-stepper.js";

export function PropertiesPanel({
  lesson,
  onChange,
}: {
  lesson: BuilderLesson;
  onChange: (lesson: BuilderLesson) => void;
}) {
  return (
    <section className="builder-side-panel" aria-label="Properties">
      <span className="eyebrow">Properties</span>
      <div className="builder-field">
        <span id="duration-stepper-label">Duration</span>
        <DurationStepper
          labelledBy="duration-stepper-label"
          value={lesson.durationMinutes}
          onChange={(value) => {
            onChange({ ...lesson, durationMinutes: value });
          }}
        />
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
        Free preview
      </label>
    </section>
  );
}
