import type { InstructorProfile } from "@centop/contracts";
import { FeatureHeading, InitialsAvatar } from "@centop/ui";

export function InstructorProfileHeader({ instructor }: { instructor: InstructorProfile }) {
  return (
    <div className="instructor-profile">
      <InitialsAvatar name={instructor.name} />
      <div>
        <FeatureHeading title={instructor.name} copy={instructor.headline ?? ""} />
        {instructor.bio && <p className="feature-note">{instructor.bio}</p>}
        <div className="feature-actions">
          {instructor.expertiseTags.map((tag) => (
            <span className="text-sm text-primary" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
