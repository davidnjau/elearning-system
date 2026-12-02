import type { CourseSummary } from "@centop/contracts";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function RelatedCourses({ courses }: { courses: CourseSummary[] }) {
  if (courses.length === 0) return null;

  return (
    <section className="related-section">
      <div className="wrap">
        <div className="related-heading">
          <div>
            <span className="eyebrow">Keep exploring</span>
            <h2>More good places to begin.</h2>
          </div>
          <Link to="/courses">
            View all courses <ArrowRight size={15} />
          </Link>
        </div>
        <div className="related-grid">
          {courses.map((course) => (
            <article className="related-card" key={course.slug}>
              <Link
                to="/courses/$slug"
                params={{ slug: course.slug }}
                className="related-card-link"
              >
                <img
                  src={course.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
                  alt=""
                  loading="lazy"
                  width={1024}
                  height={768}
                />
                <span className="related-label">{course.category.name}</span>
                <h3>{course.title}</h3>
                <span className="related-card-bottom">
                  {course.durationMinutes} min <ArrowRight size={15} />
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
