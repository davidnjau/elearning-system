import type { CourseSummary } from "@centop/contracts";
import { CourseCard, SectionHeading } from "@centop/ui";

export function FeaturedCoursesSection({ courses }: { courses: CourseSummary[] }) {
  return (
    <section className="section-pad wrap featured-section" id="courses">
      <SectionHeading
        eyebrow="Made for the work ahead"
        title="A course for your next chapter."
        copy="Build a useful skill, put it to work, and keep growing from there."
        href="/courses"
        linkText="All courses"
      />
      <div className="featured-grid">
        {courses.slice(0, 3).map((course) => (
          <CourseCard key={course.slug} course={course} featured />
        ))}
      </div>
      <div className="course-note">
        <span className="note-star">✳</span> Every course is created for curious people and the
        places they call home.
      </div>
    </section>
  );
}
