import { Checkbox } from "@centop/ui";

import type { BuilderGate, BuilderModule } from "../builder-state.js";
import { NumericInput } from "../components/numeric-input.js";
import { earlierQuizzes, type RuleTarget, unlockRuleError } from "../domain/builder-rules.js";

function createGate(type: BuilderGate["type"], position: number): BuilderGate {
  return { type, position, quizId: null, minScorePct: null, learnerNote: null };
}

export function UnlockRuleSection({
  modules,
  target,
  gates,
  onChange,
}: {
  modules: BuilderModule[];
  target: RuleTarget;
  gates: BuilderGate[];
  onChange: (gates: BuilderGate[]) => void;
}) {
  const previousGate = gates.find((gate) => gate.type === "PREVIOUS_COMPLETE");
  const quizGate = gates.find((gate) => gate.type === "QUIZ_PASS");
  const approvalGate = gates.find((gate) => gate.type === "INSTRUCTOR_APPROVAL");
  const quizChoices = earlierQuizzes(modules, target);
  const quizError = quizGate ? unlockRuleError(modules, target, quizGate) : null;
  const chosenQuiz = quizChoices.find((lesson) => lesson.id === quizGate?.quizId);
  const note = gates[0]?.learnerNote ?? "";

  function toggleGate(type: BuilderGate["type"], checked: boolean) {
    if (checked) {
      onChange([...gates, createGate(type, gates.length)]);
    } else {
      onChange(gates.filter((gate) => gate.type !== type));
    }
  }

  function updateGate(type: BuilderGate["type"], patch: Partial<BuilderGate>) {
    onChange(gates.map((gate) => (gate.type === type ? { ...gate, ...patch } : gate)));
  }

  function updateNote(nextNote: string) {
    onChange(
      gates.map((gate) => ({ ...gate, learnerNote: nextNote.trim().length > 0 ? nextNote : null })),
    );
  }

  return (
    <div className="unlock-rule-form">
      <label className="unlock-check">
        <Checkbox
          checked={Boolean(previousGate)}
          onCheckedChange={(checked) => {
            toggleGate("PREVIOUS_COMPLETE", Boolean(checked));
          }}
        />
        Previous step complete
      </label>

      <div className="unlock-quiz-rule">
        <label className="unlock-check">
          <Checkbox
            checked={Boolean(quizGate)}
            onCheckedChange={(checked) => {
              toggleGate("QUIZ_PASS", Boolean(checked));
            }}
          />
          Pass a quiz
        </label>
        {quizGate && (
          <div className="unlock-quiz-fields">
            <label className="builder-field">
              Quiz
              <select
                className="builder-select"
                value={quizGate.quizId ?? ""}
                onChange={(event) => {
                  updateGate("QUIZ_PASS", { quizId: event.target.value || null });
                }}
              >
                <option value="">Choose an earlier quiz…</option>
                {quizChoices.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title.trim() || "Untitled quiz"}
                  </option>
                ))}
              </select>
            </label>
            <label className="builder-field">
              Min score %
              <NumericInput
                value={quizGate.minScorePct ?? null}
                min={1}
                max={100}
                allowNull
                placeholder={String(chosenQuiz?.quiz?.passMarkPct ?? 70)}
                onChange={(value) => {
                  updateGate("QUIZ_PASS", { minScorePct: value });
                }}
              />
            </label>
          </div>
        )}
        {quizError && <p className="builder-rule-error">{quizError}</p>}
      </div>

      <label className="unlock-check">
        <Checkbox
          checked={Boolean(approvalGate)}
          onCheckedChange={(checked) => {
            toggleGate("INSTRUCTOR_APPROVAL", Boolean(checked));
          }}
        />
        Instructor approval required
      </label>

      {gates.length > 0 && (
        <label className="builder-field">
          Note to learners (optional)
          <textarea
            rows={3}
            placeholder="Every checked rule must be met before learners can open this item"
            value={note}
            onChange={(event) => {
              updateNote(event.target.value);
            }}
          />
        </label>
      )}
    </div>
  );
}
