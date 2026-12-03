import { Award, BookOpen, PlayCircle } from "lucide-react";

const STEPS = [
  {
    icon: BookOpen,
    title: "Pick a course",
    copy: "Short, practical lessons you can finish around your own schedule.",
  },
  {
    icon: PlayCircle,
    title: "Learn by doing",
    copy: "Videos, readings, quizzes and practical tasks — not just slides.",
  },
  {
    icon: Award,
    title: "Earn a certificate",
    copy: "Finish the lessons, pass the quizzes, and get something to show for it.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="section-pad wrap lp-how-section" id="how">
      <span className="eyebrow">How it works</span>
      <h2>From curious to certified in three steps.</h2>
      <div className="lp-how-grid">
        {STEPS.map((step, index) => (
          <article className="lp-how-card" key={step.title}>
            <span className="lp-how-card-icon">
              <step.icon size={20} />
            </span>
            <span className="lp-how-card-number">{`0${String(index + 1)}`}</span>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
