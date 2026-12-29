import type { CourseDetail } from "@centop/contracts";
import { InitialsAvatar } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Star, UsersRound } from "lucide-react";

const CATEGORY_CHIP_CLASS: Record<string, string> = {
  agriculture: "chip-agriculture",
  sustainability: "chip-sustainability",
  "business-skills": "chip-business",
};

export function CourseDetailHero({ course }: { course: CourseDetail }) {
  return (
    <>
      <div className="detail-breadcrumb wrap">
        <Link to="/courses">
          <ArrowLeft size={14} /> All courses
        </Link>
        <span>/</span>
        <span>{course.category.name}</span>
        <span>/</span>
        <span className="breadcrumb-current">{course.title}</span>
      </div>
      <section className="detail-hero wrap">
        <div className="detail-hero-copy">
          <span
            className={`category-chip detail-category ${
              CATEGORY_CHIP_CLASS[course.category.slug] ?? "chip-agriculture"
            }`}
          >
            {course.category.name}
          </span>
          <h1>{course.title}</h1>
          <p>{course.subtitle}</p>
          <div className="detail-hero-meta">
            {course.ratingCount > 0 && course.enrollmentCount > 0 && (
              <>
                <span>
                  <Star size={15} fill="currentColor" /> {course.ratingAvg.toFixed(1)}
                </span>
                <i />{" "}
              </>
            )}
            <span>
              <UsersRound size={15} /> {course.enrollmentCount.toLocaleString("en-KE")} learners
            </span>
          </div>
          <div className="detail-instructor-line">
            <InitialsAvatar name={course.instructor.name} baseClassName="detail-mini-avatar" />
            <span>
              Created by{" "}
              <strong>
                <Link to="/instructors/$slug" params={{ slug: course.instructor.slug }}>
                  {course.instructor.name}
                </Link>
              </strong>
            </span>
          </div>
        </div>
        <div className="detail-hero-image">
          <img
            src={course.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
            alt={course.title}
            width={1024}
            height={768}
          />
        </div>
      </section>
    </>
  );
}
