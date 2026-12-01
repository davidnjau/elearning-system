import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CourseCard, PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { getInstructor, instructorCourses } from "@/lib/academy-features";
export const Route = createFileRoute("/instructors_/$slug")({
  head: ({ params }) =>
    featureHead(
      getInstructor(params.slug)?.name ?? "Instructor unavailable",
      "Discover a sample instructor's expertise and practical learning paths.",
    ),
  component: InstructorProfile,
});
function InstructorProfile() {
  const { slug } = Route.useParams();
  const instructor = getInstructor(slug);
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <Button variant="ghost" asChild>
          <Link to="/instructors">
            <ArrowLeft size={15} /> All instructors
          </Link>
        </Button>
        {instructor ? (
          <>
            <div className="instructor-profile">
              <span className="learner-avatar">{instructor.initials}</span>
              <div>
                <FeatureHeading
                  title={instructor.name.replace(/^Sample /, "")}
                  copy={instructor.role}
                />
                <p className="feature-note">
                  This illustrative educator focuses on{" "}
                  {instructor.expertise.join(" and ").toLowerCase()}. Their sample learning path
                  connects thoughtful questions with practical exercises and local action.
                </p>
                <div className="feature-actions">
                  {instructor.expertise.map((skill) => (
                    <span className="text-sm text-primary" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
                <Button variant="outline" asChild>
                  <Link to="/community">
                    <MessageCircle size={15} /> Visit the community
                  </Link>
                </Button>
              </div>
            </div>
            <h2 className="text-2xl font-semibold my-8">Sample courses</h2>
            <div className="feature-grid">
              {instructorCourses(instructor.name).map((course) => (
                <CourseCard course={course} key={course.slug} />
              ))}
            </div>
          </>
        ) : (
          <FeatureHeading
            title="Instructor unavailable"
            copy="This instructor isn't part of the sample academy."
          />
        )}
      </section>
    </PageFrame>
  );
}
