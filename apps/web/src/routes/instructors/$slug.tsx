import type { InstructorProfile } from "@centop/contracts";
import { Button, CourseCard, FeatureHeading } from "@centop/ui";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { InstructorProfileHeader } from "../../features/instructors/components/profile-header.js";
import {
  instructorDetailQueryOptions,
  useInstructorDetail,
} from "../../features/instructors/hooks/use-instructor-detail.js";

export const Route = createFileRoute("/instructors/$slug")({
  loader: async ({ context, params }): Promise<InstructorProfile> => {
    const instructor = await context.queryClient.query({
      ...instructorDetailQueryOptions(params.slug),
      staleTime: "static",
    });
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!instructor) throw notFound();
    return instructor;
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `${loaderData.name} · CENTOP ACADEMY`
      : "Instructor · CENTOP ACADEMY";
    const description =
      loaderData?.headline ?? "Discover an instructor's expertise and learning paths.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: InstructorProfilePage,
  notFoundComponent: InstructorNotFound,
});

function InstructorProfilePage() {
  const { slug } = Route.useParams();
  const { data: instructor } = useInstructorDetail(slug);
  if (!instructor) return null;

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <Button variant="ghost" asChild>
          <Link to="/instructors">
            <ArrowLeft size={15} /> All instructors
          </Link>
        </Button>
        <InstructorProfileHeader instructor={instructor} />
        {instructor.courses.length > 0 && (
          <>
            <h2 className="my-8 text-2xl font-semibold">Courses</h2>
            <div className="feature-grid">
              {instructor.courses.map((course) => (
                <CourseCard course={course} key={course.slug} />
              ))}
            </div>
          </>
        )}
      </section>
    </AppPageFrame>
  );
}

function InstructorNotFound() {
  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <FeatureHeading
          title="Instructor unavailable"
          copy="This instructor isn't on the academy."
        />
        <Button variant="outline" asChild>
          <Link to="/instructors">
            <ArrowLeft size={15} /> All instructors
          </Link>
        </Button>
      </section>
    </AppPageFrame>
  );
}
