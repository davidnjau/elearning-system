import { FeatureHeading } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { InstructorCard } from "../../features/instructors/components/instructor-card.js";
import {
  instructorsQueryOptions,
  useInstructors,
} from "../../features/instructors/hooks/use-instructors.js";

export const Route = createFileRoute("/instructors/")({
  head: () => ({
    meta: [
      { title: "Meet the instructors · CENTOP ACADEMY" },
      {
        name: "description",
        content: "Meet the instructors across agriculture, sustainability and business skills.",
      },
      { property: "og:title", content: "Meet the instructors · CENTOP ACADEMY" },
      {
        property: "og:description",
        content: "Meet the instructors across agriculture, sustainability and business skills.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.query({ ...instructorsQueryOptions, staleTime: "static" }),
  component: InstructorsPage,
});

function InstructorsPage() {
  const { data: instructors } = useInstructors();

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Learn with practical minds."
          copy="Meet the instructors behind our learning paths."
        />
        <div className="feature-grid">
          {instructors.map((instructor) => (
            <InstructorCard instructor={instructor} key={instructor.slug} />
          ))}
        </div>
      </section>
    </AppPageFrame>
  );
}
