import type { AdminCourseSummary } from "@centop/contracts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { MoreHorizontal, Star } from "lucide-react";

import {
  useUpdateAdminCourseFeatured,
  useUpdateAdminCourseStatus,
} from "../hooks/use-admin-courses.js";

function priceLabel(course: AdminCourseSummary): string {
  return course.isFree
    ? "Free"
    : `KSh ${Math.round(course.priceMinor / 100).toLocaleString("en-KE")}`;
}

function CourseRow({ course }: { course: AdminCourseSummary }) {
  const updateStatus = useUpdateAdminCourseStatus();
  const updateFeatured = useUpdateAdminCourseFeatured();

  return (
    <div className="dashboard-goal admin-instructor-row">
      <div className="studio-draft-copy">
        <label>
          <Link to="/courses/$slug" params={{ slug: course.slug }}>
            {course.title}
          </Link>
          {course.isFeatured && <Star size={13} className="admin-course-featured-star" />}
        </label>
        <small>
          By {course.instructorName} · {priceLabel(course)}
        </small>
        <span className="dashboard-goal-due">
          {course.enrollmentCount} learner{course.enrollmentCount === 1 ? "" : "s"}
        </span>
      </div>
      <button
        type="button"
        className={`approval-status admin-status-${course.status.toLowerCase()} admin-status-toggle`}
        disabled={updateStatus.isPending}
        title={course.status === "PUBLISHED" ? "Click to deactivate" : "Click to activate"}
        onClick={() => {
          updateStatus.mutate({
            id: course.id,
            status: course.status === "PUBLISHED" ? "DEACTIVATED" : "PUBLISHED",
          });
        }}
      >
        {course.status === "PUBLISHED" ? "active" : course.status.toLowerCase().replace("_", " ")}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="admin-row-menu-trigger"
            aria-label={`More actions for ${course.title}`}
          >
            <MoreHorizontal size={16} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/courses/$slug" params={{ slug: course.slug }}>
              View course
            </Link>
          </DropdownMenuItem>
          {course.status !== "PUBLISHED" && (
            <DropdownMenuItem
              onSelect={() => {
                updateStatus.mutate({ id: course.id, status: "PUBLISHED" });
              }}
            >
              Publish
            </DropdownMenuItem>
          )}
          {course.status === "PUBLISHED" && (
            <DropdownMenuItem
              onSelect={() => {
                updateStatus.mutate({ id: course.id, status: "ARCHIVED" });
              }}
            >
              Archive
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onSelect={() => {
              updateFeatured.mutate({ id: course.id, isFeatured: !course.isFeatured });
            }}
          >
            {course.isFeatured ? "Unfeature" : "Feature"}
          </DropdownMenuItem>
          {course.status !== "DEACTIVATED" && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => {
                updateStatus.mutate({ id: course.id, status: "DEACTIVATED" });
              }}
            >
              Deactivate
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function CourseList({ courses }: { courses: AdminCourseSummary[] }) {
  if (courses.length === 0) {
    return <p className="feature-note">No courses match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {courses.map((course) => (
        <CourseRow key={course.id} course={course} />
      ))}
    </div>
  );
}
