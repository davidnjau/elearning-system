import { Button } from "@centop/ui";
import { Plus } from "lucide-react";

import {
  countUnlockRules,
  totalDurationMinutes,
  totalLessonCount,
  type BuilderModule,
} from "../builder-state.js";

function pluralize(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? "" : "s"}`;
}

export function BuilderFooter({
  modules,
  certificateLabel,
  onAddModule,
}: {
  modules: BuilderModule[];
  certificateLabel: string;
  onAddModule: () => void;
}) {
  return (
    <div className="builder-bottom-actions">
      <Button variant="outline" onClick={onAddModule}>
        <Plus size={14} /> Add module
      </Button>
      <span className="builder-totals">
        {pluralize(modules.length, "module")} · {pluralize(totalLessonCount(modules), "lesson")} ·{" "}
        {totalDurationMinutes(modules)} min · {pluralize(countUnlockRules(modules), "unlock rule")}{" "}
        · {certificateLabel}
      </span>
    </div>
  );
}
