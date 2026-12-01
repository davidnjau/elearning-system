import { useState } from "react";
import { ChevronDown, ChevronUp, Copy, LockKeyhole, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  createLesson,
  createModule,
  createQuiz,
  duplicateLesson,
  duplicateModule,
  earlierQuizLessons,
  freshId,
  lessonTypes,
  moveItem,
  unlockRuleChips,
  unlockRuleError,
  type CourseDraft,
  type DraftLesson,
  type DraftModule,
  type Quiz,
  type QuizQuestion,
  type RuleTarget,
  type UnlockRule,
} from "@/lib/course-builder";

type Removal = { kind: "module" | "lesson"; moduleId: string; lessonId?: string; label: string };

type CourseBuilderProps = { draft: CourseDraft; onChange: (draft: CourseDraft) => void };

export function CourseBuilder({ draft, onChange }: CourseBuilderProps) {
  const [ruleTarget, setRuleTarget] = useState<RuleTarget | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const targetModule = draft.modules.find((module) => module.id === ruleTarget?.moduleId);
  const targetLesson = targetModule?.lessons.find((lesson) => lesson.id === ruleTarget?.lessonId);
  const currentRule = ruleTarget ? (targetLesson ?? targetModule)?.unlock : undefined;
  const targetTitle = targetLesson?.title || targetModule?.title || "Course item";

  function updateModule(moduleId: string, update: Partial<DraftModule>) {
    onChange({
      ...draft,
      modules: draft.modules.map((module) =>
        module.id === moduleId ? { ...module, ...update } : module,
      ),
    });
  }
  function updateLesson(moduleId: string, lessonId: string, update: Partial<DraftLesson>) {
    onChange({
      ...draft,
      modules: draft.modules.map((module) =>
        module.id === moduleId
          ? {
              ...module,
              lessons: module.lessons.map((lesson) =>
                lesson.id === lessonId ? { ...lesson, ...update } : lesson,
              ),
            }
          : module,
      ),
    });
  }
  function updateQuiz(moduleId: string, lesson: DraftLesson, update: Partial<Quiz>) {
    updateLesson(moduleId, lesson.id, { quiz: { ...lesson.quiz, ...update } });
  }
  function updateQuestion(
    moduleId: string,
    lesson: DraftLesson,
    questionId: string,
    update: Partial<QuizQuestion>,
  ) {
    updateQuiz(moduleId, lesson, {
      questions: lesson.quiz.questions.map((question) =>
        question.id === questionId ? { ...question, ...update } : question,
      ),
    });
  }
  function updateRule(update: Partial<UnlockRule>) {
    if (!ruleTarget || !currentRule) return;
    const nextRule = { ...currentRule, ...update };
    if (ruleTarget.lessonId)
      updateLesson(ruleTarget.moduleId, ruleTarget.lessonId, { unlock: nextRule });
    else updateModule(ruleTarget.moduleId, { unlock: nextRule });
  }
  function confirmRemoval() {
    if (!removal) return;
    if (removal.kind === "module")
      onChange({
        ...draft,
        modules: draft.modules.filter((module) => module.id !== removal.moduleId),
      });
    else
      onChange({
        ...draft,
        modules: draft.modules.map((module) =>
          module.id === removal.moduleId
            ? {
                ...module,
                lessons: module.lessons.filter((lesson) => lesson.id !== removal.lessonId),
              }
            : module,
        ),
      });
    setRemoval(null);
    setRuleTarget(null);
  }

  return (
    <>
      <div className="builder-course-fields">
        <label className="builder-field builder-course-title">
          Course title
          <Input
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
            placeholder="e.g. Drip irrigation basics"
          />
        </label>
        <div className="builder-course-meta">
          <label className="builder-field">
            Category
            <select
              className="builder-select"
              value={draft.category}
              onChange={(event) => onChange({ ...draft, category: event.target.value })}
            >
              {["Agriculture", "Sustainability", "Business skills"].map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="builder-field">
            Format
            <select
              className="builder-select"
              value={draft.format}
              onChange={(event) => onChange({ ...draft, format: event.target.value })}
            >
              {["Self-paced", "Live", "Hybrid"].map((format) => (
                <option key={format}>{format}</option>
              ))}
            </select>
          </label>
          <label className="builder-field">
            Price (KSh)
            <Input
              type="number"
              min={0}
              value={draft.price}
              onChange={(event) =>
                onChange({ ...draft, price: Math.max(0, Number(event.target.value)) })
              }
            />
          </label>
        </div>
      </div>

      <div className="builder-modules">
        {draft.modules.map((module, moduleIndex) => (
          <section
            className="builder-module"
            key={module.id}
            aria-label={`Module ${moduleIndex + 1}`}
          >
            <div className="builder-module-topline">
              <span className="eyebrow">Module {moduleIndex + 1}</span>
              <ItemControls
                label={module.title || `Module ${moduleIndex + 1}`}
                disableUp={moduleIndex === 0}
                disableDown={moduleIndex === draft.modules.length - 1}
                onMoveUp={() =>
                  onChange({ ...draft, modules: moveItem(draft.modules, moduleIndex, -1) })
                }
                onMoveDown={() =>
                  onChange({ ...draft, modules: moveItem(draft.modules, moduleIndex, 1) })
                }
                onDuplicate={() =>
                  onChange({ ...draft, modules: duplicateModule(draft.modules, module.id) })
                }
                onRemove={() =>
                  setRemoval({
                    kind: "module",
                    moduleId: module.id,
                    label: module.title || `Module ${moduleIndex + 1}`,
                  })
                }
                onLock={() => setRuleTarget({ moduleId: module.id })}
                locked={unlockRuleChips(draft.modules, module.unlock).length > 0}
              />
            </div>
            <div className="builder-module-fields">
              <label className="builder-field">
                Module title
                <Input
                  aria-label={`Module ${moduleIndex + 1} title`}
                  value={module.title}
                  onChange={(event) => updateModule(module.id, { title: event.target.value })}
                />
              </label>
              <label className="builder-field">
                Optional summary
                <Textarea
                  aria-label={`Module ${moduleIndex + 1} summary`}
                  rows={2}
                  value={module.summary}
                  onChange={(event) => updateModule(module.id, { summary: event.target.value })}
                  placeholder="What will learners explore in this module?"
                />
              </label>
            </div>
            <RuleSummary draft={draft} target={{ moduleId: module.id }} rule={module.unlock} />

            <div className="builder-lesson-list">
              {module.lessons.map((lesson, lessonIndex) => (
                <article className="builder-lesson" key={lesson.id}>
                  <div className="builder-lesson-heading">
                    <span>Lesson {lessonIndex + 1}</span>
                    <ItemControls
                      label={lesson.title || `Lesson ${lessonIndex + 1}`}
                      disableUp={lessonIndex === 0}
                      disableDown={lessonIndex === module.lessons.length - 1}
                      onMoveUp={() =>
                        updateModule(module.id, {
                          lessons: moveItem(module.lessons, lessonIndex, -1),
                        })
                      }
                      onMoveDown={() =>
                        updateModule(module.id, {
                          lessons: moveItem(module.lessons, lessonIndex, 1),
                        })
                      }
                      onDuplicate={() =>
                        onChange({
                          ...draft,
                          modules: duplicateLesson(draft.modules, module.id, lesson.id),
                        })
                      }
                      onRemove={() =>
                        setRemoval({
                          kind: "lesson",
                          moduleId: module.id,
                          lessonId: lesson.id,
                          label: lesson.title || `Lesson ${lessonIndex + 1}`,
                        })
                      }
                      onLock={() => setRuleTarget({ moduleId: module.id, lessonId: lesson.id })}
                      locked={unlockRuleChips(draft.modules, lesson.unlock).length > 0}
                    />
                  </div>
                  <div className="builder-lesson-fields">
                    <label className="builder-field builder-lesson-title">
                      Lesson title
                      <Input
                        aria-label={`${module.title} lesson ${lessonIndex + 1} title`}
                        value={lesson.title}
                        onChange={(event) =>
                          updateLesson(module.id, lesson.id, { title: event.target.value })
                        }
                      />
                    </label>
                    <label className="builder-field">
                      Type
                      <select
                        className="builder-select"
                        aria-label={`${lesson.title} type`}
                        value={lesson.type}
                        onChange={(event) =>
                          updateLesson(module.id, lesson.id, {
                            type: event.target.value as DraftLesson["type"],
                          })
                        }
                      >
                        {lessonTypes.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </select>
                    </label>
                    <label className="builder-field builder-duration">
                      Minutes
                      <Input
                        aria-label={`${lesson.title} duration in minutes`}
                        type="number"
                        min={1}
                        value={lesson.duration}
                        onChange={(event) =>
                          updateLesson(module.id, lesson.id, {
                            duration: Math.max(1, Number(event.target.value)),
                          })
                        }
                      />
                    </label>
                  </div>
                  <RuleSummary
                    draft={draft}
                    target={{ moduleId: module.id, lessonId: lesson.id }}
                    rule={lesson.unlock}
                  />
                  {lesson.type === "Quiz" && (
                    <QuizBuilder
                      lesson={lesson}
                      onChange={(quiz) => updateQuiz(module.id, lesson, quiz)}
                    />
                  )}
                </article>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateModule(module.id, {
                  lessons: [...module.lessons, createLesson(`Lesson ${module.lessons.length + 1}`)],
                })
              }
            >
              <Plus size={14} /> Add lesson
            </Button>
          </section>
        ))}
      </div>

      <div className="builder-bottom-actions">
        <Button
          variant="outline"
          onClick={() =>
            onChange({
              ...draft,
              modules: [...draft.modules, createModule(`Module ${draft.modules.length + 1}`)],
            })
          }
        >
          <Plus size={14} /> Add module
        </Button>
      </div>

      <Dialog
        open={Boolean(ruleTarget && currentRule)}
        onOpenChange={(open) => {
          if (!open) setRuleTarget(null);
        }}
      >
        <DialogContent className="unlock-dialog">
          <DialogHeader>
            <DialogTitle>Unlock rule</DialogTitle>
            <DialogDescription>
              {targetTitle} · All checked rules must be met before a learner can open this item.
            </DialogDescription>
          </DialogHeader>
          {currentRule && ruleTarget && (
            <div className="unlock-rule-form">
              <label className="unlock-check">
                <Checkbox
                  checked={currentRule.previousComplete}
                  onCheckedChange={(checked) => updateRule({ previousComplete: checked === true })}
                />
                <span>Previous step complete</span>
              </label>
              <div className="unlock-quiz-rule">
                <label className="unlock-check">
                  <Checkbox
                    checked={currentRule.requireQuiz}
                    onCheckedChange={(checked) => {
                      const firstQuiz = earlierQuizLessons(draft.modules, ruleTarget)[0];
                      updateRule({
                        requireQuiz: checked === true,
                        quizLessonId:
                          checked === true ? (firstQuiz?.id ?? null) : currentRule.quizLessonId,
                        minimumScore:
                          checked === true
                            ? (firstQuiz?.quiz.passMark ?? 70)
                            : currentRule.minimumScore,
                      });
                    }}
                  />
                  <span>Pass a quiz</span>
                </label>
                {currentRule.requireQuiz && (
                  <div className="unlock-quiz-fields">
                    <label className="builder-field">
                      Earlier quiz
                      <select
                        className="builder-select"
                        aria-label="Required earlier quiz"
                        value={currentRule.quizLessonId ?? ""}
                        onChange={(event) => {
                          const quiz = earlierQuizLessons(draft.modules, ruleTarget).find(
                            (lesson) => lesson.id === event.target.value,
                          );
                          updateRule({
                            quizLessonId: event.target.value || null,
                            minimumScore: quiz?.quiz.passMark ?? 70,
                          });
                        }}
                      >
                        <option value="">Choose a quiz</option>
                        {earlierQuizLessons(draft.modules, ruleTarget).map((quiz) => (
                          <option key={quiz.id} value={quiz.id}>
                            {quiz.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="builder-field">
                      Minimum score %
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={currentRule.minimumScore}
                        onChange={(event) =>
                          updateRule({
                            minimumScore: Math.min(100, Math.max(0, Number(event.target.value))),
                          })
                        }
                      />
                    </label>
                  </div>
                )}
              </div>
              <label className="unlock-check">
                <Checkbox
                  checked={currentRule.instructorApproval}
                  onCheckedChange={(checked) =>
                    updateRule({ instructorApproval: checked === true })
                  }
                />
                <span>Instructor approval required</span>
              </label>
              {unlockRuleError(draft.modules, ruleTarget, currentRule) && (
                <p className="builder-rule-error" role="alert">
                  {unlockRuleError(draft.modules, ruleTarget, currentRule)}
                </p>
              )}
              <label className="builder-field">
                Note to learners <span className="builder-optional">Optional</span>
                <Textarea
                  rows={3}
                  value={currentRule.note}
                  onChange={(event) => updateRule({ note: event.target.value })}
                  placeholder="Explain what learners should do next."
                />
              </label>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(removal)}
        onOpenChange={(open) => {
          if (!open) setRemoval(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removal?.kind}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{removal?.label}” will be removed from this temporary course draft. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep {removal?.kind}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoval}>Remove {removal?.kind}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

type ItemControlsProps = {
  label: string;
  disableUp: boolean;
  disableDown: boolean;
  locked: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onLock: () => void;
};
function ItemControls({
  label,
  disableUp,
  disableDown,
  locked,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
  onLock,
}: ItemControlsProps) {
  return (
    <div className="builder-item-controls">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${label} up`}
        title="Move up"
        disabled={disableUp}
        onClick={onMoveUp}
      >
        <ChevronUp />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Move ${label} down`}
        title="Move down"
        disabled={disableDown}
        onClick={onMoveDown}
      >
        <ChevronDown />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Duplicate ${label}`}
        title="Duplicate"
        onClick={onDuplicate}
      >
        <Copy />
      </Button>
      <Button
        variant={locked ? "secondary" : "ghost"}
        size="icon"
        aria-label={`Unlock rule for ${label}`}
        title="Unlock rule"
        onClick={onLock}
      >
        <LockKeyhole />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Remove ${label}`}
        title="Remove"
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

function RuleSummary({
  draft,
  target,
  rule,
}: {
  draft: CourseDraft;
  target: RuleTarget;
  rule: UnlockRule;
}) {
  const chips = unlockRuleChips(draft.modules, rule);
  const error = unlockRuleError(draft.modules, target, rule);
  if (!chips.length && !error) return null;
  return (
    <div className="builder-rule-summary">
      {chips.length > 0 && (
        <div className="builder-rule-chips">
          {chips.map((chip) => (
            <span className="builder-rule-chip" key={chip}>
              <LockKeyhole size={12} />
              {chip}
            </span>
          ))}
        </div>
      )}
      {error && (
        <p className="builder-rule-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function QuizBuilder({
  lesson,
  onChange,
}: {
  lesson: DraftLesson;
  onChange: (update: Partial<Quiz>) => void;
}) {
  function updateQuestion(questionId: string, update: Partial<QuizQuestion>) {
    onChange({
      questions: lesson.quiz.questions.map((question) =>
        question.id === questionId ? { ...question, ...update } : question,
      ),
    });
  }
  return (
    <div className="quiz-builder">
      <div className="quiz-builder-heading">
        <div>
          <strong>Quiz builder</strong>
          <p>Add questions and choose the correct answer for each one.</p>
        </div>
        <label className="builder-field quiz-pass-mark">
          Pass mark %
          <Input
            type="number"
            min={0}
            max={100}
            value={lesson.quiz.passMark}
            onChange={(event) =>
              onChange({ passMark: Math.min(100, Math.max(0, Number(event.target.value))) })
            }
          />
        </label>
      </div>
      {lesson.quiz.questions.map((question, questionIndex) => (
        <div className="quiz-question" key={question.id}>
          <div className="quiz-question-topline">
            <span>Question {questionIndex + 1}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove question ${questionIndex + 1} from ${lesson.title}`}
              disabled={lesson.quiz.questions.length === 1}
              onClick={() =>
                onChange({
                  questions: lesson.quiz.questions.filter((item) => item.id !== question.id),
                })
              }
            >
              <Trash2 />
            </Button>
          </div>
          <label className="builder-field">
            Question
            <Input
              aria-label={`Question ${questionIndex + 1} text`}
              value={question.prompt}
              onChange={(event) => updateQuestion(question.id, { prompt: event.target.value })}
            />
          </label>
          <div className="quiz-options">
            {question.options.map((option, optionIndex) => (
              <div className="quiz-option" key={option.id}>
                <input
                  type="radio"
                  name={`correct-${question.id}`}
                  aria-label={`Correct answer: question ${questionIndex + 1}, option ${optionIndex + 1}`}
                  checked={question.correctOptionId === option.id}
                  onChange={() => updateQuestion(question.id, { correctOptionId: option.id })}
                />
                <Input
                  aria-label={`Question ${questionIndex + 1} option ${optionIndex + 1}`}
                  value={option.text}
                  onChange={(event) =>
                    updateQuestion(question.id, {
                      options: question.options.map((item) =>
                        item.id === option.id ? { ...item, text: event.target.value } : item,
                      ),
                    })
                  }
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove question ${questionIndex + 1} option ${optionIndex + 1}`}
                  disabled={question.options.length <= 2}
                  onClick={() => {
                    const options = question.options.filter((item) => item.id !== option.id);
                    updateQuestion(question.id, {
                      options,
                      correctOptionId:
                        question.correctOptionId === option.id
                          ? (options[0]?.id ?? "")
                          : question.correctOptionId,
                    });
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              updateQuestion(question.id, {
                options: [
                  ...question.options,
                  { id: freshId("option"), text: `Option ${question.options.length + 1}` },
                ],
              })
            }
          >
            <Plus size={14} /> Add option
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          const question = createQuiz().questions[0];
          if (question) onChange({ questions: [...lesson.quiz.questions, question] });
        }}
      >
        <Plus size={14} /> Add question
      </Button>
    </div>
  );
}
