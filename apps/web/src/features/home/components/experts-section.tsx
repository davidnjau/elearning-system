import type { InstructorSummary } from "@centop/contracts";
import { InitialsAvatar, SectionHeading } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function ExpertsSection({ instructors }: { instructors: InstructorSummary[] }) {
  return (
    <section className="section-pad experts-section" id="experts">
      <div className="wrap">
        <SectionHeading
          eyebrow="Good company, great guides"
          title="Learn with people who get it."
          copy="Meet the instructor community — people who turn on-the-ground experience into thoughtful learning."
        />
        <div className="experts-grid">
          {instructors.slice(0, 3).map((instructor) => (
            <article className="expert-card" key={instructor.slug}>
              <InitialsAvatar name={instructor.name} baseClassName="expert-avatar" />
              <h3>{instructor.name}</h3>
              <p>{instructor.headline}</p>
              <div className="expert-tags">
                {instructor.expertiseTags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <Link to="/instructors" className="experts-link">
          Meet your next great teacher <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
