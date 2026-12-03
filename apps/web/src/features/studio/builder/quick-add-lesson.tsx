import { FileText, HelpCircle, Video, Wrench } from "lucide-react";

import {
  createDefaultLesson,
  type BuilderLesson,
  type BuilderLessonType,
} from "../builder-state.js";

const QUICK_ADD_TILES: { value: BuilderLessonType; label: string; icon: typeof Video }[] = [
  { value: "VIDEO", label: "Video", icon: Video },
  { value: "READING", label: "Article", icon: FileText },
  { value: "QUIZ", label: "Quiz", icon: HelpCircle },
  { value: "ASSIGNMENT", label: "Practical Task", icon: Wrench },
];

/// Creates the module's first lesson with the chosen content type active in
/// one click — only shown while a module has zero lessons.
export function QuickAddLessonTiles({ onAdd }: { onAdd: (lesson: BuilderLesson) => void }) {
  return (
    <div className="quick-add-tiles" role="group" aria-label="Add the first lesson">
      {QUICK_ADD_TILES.map((tile) => (
        <button
          key={tile.value}
          type="button"
          className="quick-add-tile"
          onClick={() => {
            onAdd({ ...createDefaultLesson(), type: tile.value });
          }}
        >
          <tile.icon size={22} />
          {tile.label}
        </button>
      ))}
    </div>
  );
}
