import { Checkbox } from "@centop/ui";

import type { BuilderGate } from "../builder-state.js";

function createGate(type: BuilderGate["type"], position: number): BuilderGate {
  return { type, position };
}

/// Plain checkboxes, no further configuration — which quiz(zes) a "Pass a
/// quiz" gate requires is resolved by position on the server/preview
/// simulation (see evaluate-gates.domain.ts), not chosen here.
export function PrerequisitesPanel({
  title = "Prerequisites",
  gates,
  onChange,
  previousCompleteLabel,
  quizPassLabel,
  showPreviousComplete,
  showQuizPass,
  firstItemMessage = "This is the first lesson, so there is no earlier lesson or quiz to require.",
}: {
  title?: string;
  gates: BuilderGate[];
  onChange: (gates: BuilderGate[]) => void;
  previousCompleteLabel: string;
  quizPassLabel: string;
  showPreviousComplete: boolean;
  showQuizPass: boolean;
  firstItemMessage?: string;
}) {
  const previousGate = gates.find((gate) => gate.type === "PREVIOUS_COMPLETE");
  const quizGate = gates.find((gate) => gate.type === "QUIZ_PASS");
  const approvalGate = gates.find((gate) => gate.type === "INSTRUCTOR_APPROVAL");

  function toggleGate(type: BuilderGate["type"], checked: boolean) {
    if (checked) {
      onChange([...gates, createGate(type, gates.length)]);
    } else {
      onChange(gates.filter((gate) => gate.type !== type));
    }
  }

  return (
    <section className="builder-side-panel" aria-label={title}>
      <span className="eyebrow">{title}</span>
      {!showPreviousComplete && !showQuizPass && <p className="feature-note">{firstItemMessage}</p>}
      {showPreviousComplete && (
        <label className="unlock-check">
          <Checkbox
            checked={Boolean(previousGate)}
            onCheckedChange={(checked) => {
              toggleGate("PREVIOUS_COMPLETE", Boolean(checked));
            }}
          />
          {previousCompleteLabel}
        </label>
      )}
      {showQuizPass && (
        <label className="unlock-check">
          <Checkbox
            checked={Boolean(quizGate)}
            onCheckedChange={(checked) => {
              toggleGate("QUIZ_PASS", Boolean(checked));
            }}
          />
          {quizPassLabel}
        </label>
      )}
      <label className="unlock-check">
        <Checkbox
          checked={Boolean(approvalGate)}
          onCheckedChange={(checked) => {
            toggleGate("INSTRUCTOR_APPROVAL", Boolean(checked));
          }}
        />
        Instructor approval
      </label>
    </section>
  );
}
