import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@centop/ui";

import type { BuilderModule } from "../builder-state.js";

import { UnlockRuleSection } from "./unlock-rule-section.js";

export function ModuleSheet({
  open,
  onOpenChange,
  modules,
  moduleIndex,
  courseModule,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modules: BuilderModule[];
  moduleIndex: number;
  courseModule: BuilderModule;
  onChange: (courseModule: BuilderModule) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Module {moduleIndex + 1} · Edit details</SheetTitle>
        </SheetHeader>

        <div className="unlock-rule-form" style={{ marginTop: 20 }}>
          <span className="eyebrow">Basics</span>
          <label className="builder-field">
            Title
            <input
              value={courseModule.title}
              onChange={(event) => {
                onChange({ ...courseModule, title: event.target.value });
              }}
              placeholder={`Module ${String(moduleIndex + 1)}`}
            />
          </label>
          <label className="builder-field">
            Summary (optional)
            <textarea
              rows={3}
              value={courseModule.summary ?? ""}
              onChange={(event) => {
                onChange({ ...courseModule, summary: event.target.value || null });
              }}
            />
          </label>

          <span className="eyebrow">Unlock rule</span>
          <p className="feature-note">Applies to every lesson inside this module.</p>
          <UnlockRuleSection
            modules={modules}
            target={{ moduleId: courseModule.id ?? "" }}
            gates={courseModule.gates}
            onChange={(gates) => {
              onChange({ ...courseModule, gates });
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
