import type { AdminCourseSummary } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { Eye, MoreHorizontal, Star } from "lucide-react";
import { useState } from "react";

import {
  useUpdateAdminCourseFeatured,
  useUpdateAdminCourseStatus,
} from "../hooks/use-admin-courses.js";

function priceLabel(course: AdminCourseSummary): string {
  return course.isFree
    ? "Free"
    : `KSh ${Math.round(course.priceMinor / 100).toLocaleString("en-KE")}`;
}

function CourseDetailsDialog({
  course,
  onOpenChange,
}: {
  course: AdminCourseSummary | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(course)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{course?.title}</DialogTitle>
        </DialogHeader>
        {course && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Instructor</dt>
              <dd>{course.instructorName}</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>{priceLabel(course)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{course.status.toLowerCase().replace("_", " ")}</dd>
            </div>
            <div>
              <dt>Featured</dt>
              <dd>{course.isFeatured ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>Learners</dt>
              <dd>{course.enrollmentCount}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{new Date(course.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        )}
        <DialogFooter>
          {course && (
            <Button variant="outline" asChild>
              <Link to="/courses/$slug" params={{ slug: course.slug }}>
                View public course page
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CourseRow({
  course,
  index,
  onView,
}: {
  course: AdminCourseSummary;
  index: number;
  onView: () => void;
}) {
  const updateStatus = useUpdateAdminCourseStatus();
  const updateFeatured = useUpdateAdminCourseFeatured();

  return (
    <div className="dashboard-goal admin-instructor-row">
      <span className="dashboard-goal-index">{index + 1}.</span>
      <div className="studio-draft-copy">
        <label>
          {course.title}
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
      <Button variant="outline" size="sm" onClick={onView}>
        <Eye size={14} /> View
      </Button>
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
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = courses.find((course) => course.id === viewingId);

  if (courses.length === 0) {
    return <p className="feature-note">No courses match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {courses.map((course, index) => (
        <CourseRow
          key={course.id}
          course={course}
          index={index}
          onView={() => {
            setViewingId(course.id);
          }}
        />
      ))}
      <CourseDetailsDialog
        course={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
