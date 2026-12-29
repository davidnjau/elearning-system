import type { HowItWorksStep } from "@centop/contracts";
import { Award, BookOpen, PlayCircle } from "lucide-react";

const STEP_ICONS = [BookOpen, PlayCircle, Award];

export function HowItWorksSection({
  eyebrow,
  title,
  steps,
}: {
  eyebrow: string;
  title: string;
  steps: readonly [HowItWorksStep, HowItWorksStep, HowItWorksStep];
}) {
  return (
    <section className="section-pad wrap lp-how-section" id="how">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <div className="lp-how-grid">
        {steps.map((step, index) => {
          const Icon = STEP_ICONS[index] ?? BookOpen;
          return (
            <article className="lp-how-card" key={step.title}>
              <span className="lp-how-card-icon">
                <Icon size={20} />
              </span>
              <span className="lp-how-card-number">{`0${String(index + 1)}`}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
