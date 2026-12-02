import { Button, Progress } from "@centop/ui";
import { CheckCircle2, Circle, LockKeyhole } from "lucide-react";
import { useMemo, useState } from "react";

import { totalLessonCount, type BuilderModule } from "../builder-state.js";
import { evaluatePreviewCourse } from "../domain/preview-evaluation.js";

export function LearnerPreviewTab({ modules }: { modules: BuilderModule[] }) {
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [quizScoresByLessonId, setQuizScoresByLessonId] = useState<Map<string, number>>(new Map());
  const [approvedGateIds, setApprovedGateIds] = useState<Set<string>>(new Set());

  const { moduleEvaluations, lessonEvaluations } = useMemo(
    () =>
      evaluatePreviewCourse(modules, {
        completedLessonIds,
        quizScoresByLessonId,
        approvedGateIds,
      }),
    [modules, completedLessonIds, quizScoresByLessonId, approvedGateIds],
  );

  const total = totalLessonCount(modules);
  const completed = completedLessonIds.size;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  function resetPreview() {
    setCompletedLessonIds(new Set());
    setQuizScoresByLessonId(new Map());
    setApprovedGateIds(new Set());
  }

  function toggleComplete(lessonId: string) {
    setCompletedLessonIds((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) next.delete(lessonId);
      else next.add(lessonId);
      return next;
    });
  }

  function simulatePassQuiz(lessonId: string) {
    setQuizScoresByLessonId((prev) => new Map(prev).set(lessonId, 100));
    setCompletedLessonIds((prev) => new Set(prev).add(lessonId));
  }

  function simulateApproval(gateId: string) {
    setApprovedGateIds((prev) => new Set(prev).add(gateId));
  }

  return (
    <div>
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Your course path</span>
          <h2>{percent}% complete.</h2>
          <p className="feature-note">
            {completed} of {total} lessons · preview activity isn&apos;t saved as real learner data.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={resetPreview}>
          Reset preview progress
        </Button>
      </div>
      <Progress value={percent} aria-label={`Preview progress: ${String(percent)}%`} />

      <div className="builder-modules" style={{ marginTop: 20 }}>
        {modules.map((courseModule, moduleIndex) => {
          const moduleEval = courseModule.id ? moduleEvaluations.get(courseModule.id) : undefined;
          const moduleLocked = moduleEval ? !moduleEval.unlocked : false;

          return (
            <section className="builder-module" key={courseModule.id ?? moduleIndex}>
              <div className="builder-module-topline">
                <span className="eyebrow">
                  {moduleLocked ? <LockKeyhole size={13} /> : null} Module {moduleIndex + 1} ·{" "}
                  {courseModule.title || `Module ${String(moduleIndex + 1)}`}
                </span>
              </div>
              {moduleLocked && moduleEval && (
                <ul className="lesson-lock-reasons">
                  {moduleEval.reasons.map((reason, index) => (
                    <li key={index}>{reason}</li>
                  ))}
                </ul>
              )}

              <div className="builder-lesson-list">
                {courseModule.lessons.map((lesson, lessonIndex) => {
                  const lessonEval = lesson.id ? lessonEvaluations.get(lesson.id) : undefined;
                  const locked = moduleLocked || (lessonEval ? !lessonEval.unlocked : false);
                  const isComplete = lesson.id ? completedLessonIds.has(lesson.id) : false;

                  return (
                    <article className="builder-lesson" key={lesson.id ?? lessonIndex}>
                      <div className="builder-lesson-heading">
                        <span>
                          {locked ? (
                            <LockKeyhole size={14} />
                          ) : isComplete ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            <Circle size={14} />
                          )}{" "}
                          Lesson {lessonIndex + 1} ·{" "}
                          {lesson.title || `Lesson ${String(lessonIndex + 1)}`}
                        </span>
                      </div>
                      {locked ? (
                        <>
                          <ul className="lesson-lock-reasons">
                            {(lessonEval?.reasons ?? []).map((reason, index) => (
                              <li key={index}>{reason}</li>
                            ))}
                          </ul>
                          {lesson.gates.some((gate) => gate.type === "INSTRUCTOR_APPROVAL") && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const gate = lesson.gates.find(
                                  (g) => g.type === "INSTRUCTOR_APPROVAL",
                                );
                                if (gate?.id) simulateApproval(gate.id);
                              }}
                            >
                              Simulate instructor approval
                            </Button>
                          )}
                        </>
                      ) : lesson.type === "QUIZ" ? (
                        <Button
                          size="sm"
                          variant={isComplete ? "outline" : "default"}
                          onClick={() => {
                            if (lesson.id) simulatePassQuiz(lesson.id);
                          }}
                        >
                          {isComplete ? "Simulated: passed 100%" : "Simulate: pass this quiz"}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant={isComplete ? "outline" : "default"}
                          onClick={() => {
                            if (lesson.id) toggleComplete(lesson.id);
                          }}
                        >
                          {isComplete ? "Mark incomplete" : "Mark complete"}
                        </Button>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
