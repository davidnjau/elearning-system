import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { instructors } from "@/lib/academy-data";
import { instructorSlug } from "@/lib/academy-features";
export const Route = createFileRoute("/instructors")({
  head: () =>
    featureHead(
      "Meet the instructors",
      "Meet six illustrative instructors across agriculture, sustainability and business skills.",
    ),
  component: Instructors,
});
function Instructors() {
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Learn with practical minds."
          copy="Meet the illustrative instructors behind our sample learning paths."
        />
        <div className="feature-grid">
          {instructors.map((item) => (
            <article className="feature-item" key={item.name}>
              <span className={`instructor-avatar avatar-${item.color}`}>{item.initials}</span>
              <h2>{item.name.replace(/^Sample /, "")}</h2>
              <p>{item.role}</p>
              <div className="feature-actions">
                {item.expertise.map((skill) => (
                  <span className="text-xs text-primary" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
              <Button variant="outline" asChild>
                <Link to="/instructors/$slug" params={{ slug: instructorSlug(item.name) }}>
                  View profile <ArrowRight size={15} />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
