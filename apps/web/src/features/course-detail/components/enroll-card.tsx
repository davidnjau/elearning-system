import type { CourseDetail } from "@centop/contracts";
import { Button } from "@centop/ui";
import { BookOpen, Clock3, LockKeyhole, MessageCircle } from "lucide-react";

import { useEnrollAction } from "../hooks/use-enroll-action.js";

function formatPrice(course: CourseDetail): string {
  if (course.isFree) return "Free";
  return `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`;
}

export function EnrollCard({ course }: { course: CourseDetail }) {
  const { label, onClick, disabled } = useEnrollAction(course);

  return (
    <div className="enroll-card">
      <div className="enroll-card-image">
        <img
          src={course.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
          alt={course.title}
          width={1024}
          height={768}
        />
        <span>Your next chapter</span>
      </div>
      <div className="enroll-card-body">
        <span className="enroll-start">
          <span className="start-pip" /> Start anytime
        </span>
        <div className="enroll-price">
          {course.isFree ? (
            <strong>Free</strong>
          ) : (
            <>
              <strong>{formatPrice(course)}</strong>
            </>
          )}
        </div>
        <Button size="lg" className="enroll-button w-full" disabled={disabled} onClick={onClick}>
          {label}
        </Button>
        <span className="enroll-safe-note">
          <LockKeyhole size={13} /> No payment gateway connected yet
        </span>
        <div className="enroll-includes">
          <strong>Inside this course</strong>
          <span>
            <BookOpen size={15} /> {course.moduleCount} modules · {course.lessonCount} lessons
          </span>
          <span>
            <Clock3 size={15} /> Learn at your own pace
          </span>
        </div>
        <div className="enroll-help">
          <MessageCircle size={14} />
          <span>
            Have a question?
            <br />
            <a href="mailto:hello@centop.example">Talk to our team</a>
          </span>
        </div>
      </div>
    </div>
  );
}
