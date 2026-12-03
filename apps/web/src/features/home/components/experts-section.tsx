import type { InstructorSummary } from "@centop/contracts";
import { InitialsAvatar, SectionHeading } from "@centop/ui";

export function ExpertsSection({ instructors }: { instructors: InstructorSummary[] }) {
  return (
    <section className="section-pad wrap lp-instructors-section" id="instructors">
      <SectionHeading
        eyebrow="Instructors"
        title="Learn with people who get it."
        copy="People who turn on-the-ground experience into thoughtful learning."
      />
      <div className="lp-instructor-grid">
        {instructors.slice(0, 3).map((instructor) => (
          <article className="lp-instructor-card" key={instructor.slug}>
            <InitialsAvatar name={instructor.name} baseClassName="lp-instructor-avatar" />
            <h3>{instructor.name}</h3>
            {instructor.headline && <p>{instructor.headline}</p>}
            <div className="lp-instructor-tags">
              {instructor.expertiseTags.slice(0, 2).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
