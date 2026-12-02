import type { CourseOutline } from "@centop/contracts";
import { Button, Progress } from "@centop/ui";
import { BookOpen, CheckCircle2, Circle, LockKeyhole } from "lucide-react";

export function LessonSidebar({
  outline,
  selectedLessonId,
  onSelect,
}: {
  outline: CourseOutline;
  selectedLessonId: string | null;
  onSelect: (lessonId: string) => void;
}) {
  return (
    <aside className="lesson-sidebar">
      <BookOpen className="text-primary" />
      <h2>Your course path</h2>
      <p className="feature-note">{outline.percentComplete}% complete</p>
      <Progress value={outline.percentComplete} aria-label="Course completion" />
      <p className="feature-note">
        {outline.completedLessonCount} of {outline.totalLessonCount} lessons complete
      </p>
      {outline.modules.map((module, moduleIndex) => (
        <div key={module.title}>
          <h3>
            {String(moduleIndex + 1).padStart(2, "0")} · {module.title}
          </h3>
          {module.lessons.map((lesson) => (
            <Button
              className="lesson-choice"
              variant={selectedLessonId === lesson.id ? "secondary" : "ghost"}
              aria-pressed={selectedLessonId === lesson.id}
              aria-label={lesson.locked ? `${lesson.title}, locked` : lesson.title}
              key={lesson.id}
              onClick={() => {
                onSelect(lesson.id);
              }}
            >
              {lesson.locked ? (
                <LockKeyhole size={14} />
              ) : lesson.completed ? (
                <CheckCircle2 size={14} />
              ) : (
                <Circle size={14} />
              )}{" "}
              {lesson.title}
            </Button>
          ))}
        </div>
      ))}
    </aside>
  );
}
