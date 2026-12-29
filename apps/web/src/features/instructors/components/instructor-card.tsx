import type { InstructorSummary } from "@centop/contracts";
import { Button, InitialsAvatar } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function InstructorCard({ instructor }: { instructor: InstructorSummary }) {
  return (
    <article className="feature-item">
      {instructor.avatarUrl ? (
        <img src={instructor.avatarUrl} alt={instructor.name} className="instructor-avatar-photo" />
      ) : (
        <InitialsAvatar name={instructor.name} />
      )}
      <h2>{instructor.name}</h2>
      <p>{instructor.headline}</p>
      <div className="feature-actions">
        {instructor.expertiseTags.map((tag) => (
          <span className="text-xs text-primary" key={tag}>
            {tag}
          </span>
        ))}
      </div>
      <Button variant="outline" asChild>
        <Link to="/instructors/$slug" params={{ slug: instructor.slug }}>
          View profile <ArrowRight size={15} />
        </Link>
      </Button>
    </article>
  );
}
