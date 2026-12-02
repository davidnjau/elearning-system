import type { OutlineLessonSchema } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { z } from "zod";

import { QuizPlayer } from "./quiz-player.js";

type OutlineLesson = z.infer<typeof OutlineLessonSchema>;

const TYPE_LABEL: Record<string, string> = {
  VIDEO: "Video",
  READING: "Reading",
  AUDIO: "Audio",
  QUIZ: "Quiz",
  ASSIGNMENT: "Activity",
  FIELD_TASK: "Field task",
  LIVE: "Live",
};

export function LessonContent({
  lesson,
  isFirst,
  isLast,
  isCompleting,
  enrolled,
  courseSlug,
  note,
  onNoteChange,
  onPrevious,
  onNext,
  onComplete,
}: {
  lesson: OutlineLesson;
  isFirst: boolean;
  isLast: boolean;
  isCompleting: boolean;
  enrolled: boolean;
  courseSlug: string;
  note: string;
  onNoteChange: (note: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onComplete: () => void;
}) {
  return (
    <article className="lesson-reading">
      <span className="eyebrow">
        {TYPE_LABEL[lesson.type] ?? lesson.type} lesson · {lesson.durationMinutes} min
      </span>
      <h2>{lesson.title}</h2>
      {lesson.type === "QUIZ" ? (
        enrolled && lesson.quizId ? (
          <QuizPlayer quizId={lesson.quizId} courseSlug={courseSlug} />
        ) : (
          <p>{lesson.content}</p>
        )
      ) : (
        <p>{lesson.content}</p>
      )}
      {enrolled && lesson.type !== "QUIZ" && (
        <div className="lesson-reflection">
          <h3>Your notes</h3>
          <textarea
            aria-label="Lesson notes"
            rows={4}
            placeholder="Jot down your thoughts…"
            value={note}
            onChange={(event) => {
              onNoteChange(event.target.value);
            }}
          />
        </div>
      )}
      <div className="feature-actions">
        <Button variant="outline" disabled={isFirst} onClick={onPrevious}>
          <ArrowLeft size={15} /> Previous
        </Button>
        {enrolled ? (
          lesson.completed ? (
            <Button disabled={isLast} onClick={onNext}>
              Next <ArrowRight size={15} />
            </Button>
          ) : lesson.type === "QUIZ" ? (
            <Button disabled>Pass the quiz to continue</Button>
          ) : (
            <Button disabled={isCompleting} onClick={onComplete}>
              {isCompleting ? "Saving…" : "Complete lesson"}
            </Button>
          )
        ) : (
          <Button asChild>
            <Link to="/courses/$slug" params={{ slug: courseSlug }}>
              Enroll to continue
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}
