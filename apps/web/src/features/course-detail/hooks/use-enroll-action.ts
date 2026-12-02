import type { CourseDetail } from "@centop/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { enrollInCourse } from "../../../lib/api-client.js";
import { useMe } from "../../auth/hooks/use-me.js";

import { enrollmentStatusQueryOptions, useEnrollmentStatus } from "./use-enrollment-status.js";

/**
 * Shared "Enroll" / "Continue learning" button behaviour for the sticky
 * sidebar card and the mobile enroll bar — same course, same rules, so one
 * source of truth instead of two copies of the branching logic.
 */
export function useEnrollAction(course: CourseDetail) {
  const { data: user } = useMe();
  const { data: enrolled } = useEnrollmentStatus(course.slug);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const enroll = useMutation({
    mutationFn: () => enrollInCourse({ data: course.slug }),
    onSuccess: () => {
      queryClient.setQueryData(enrollmentStatusQueryOptions(course.slug).queryKey, true);
    },
    onError: () => {
      toast("Could not enroll in this course", { description: "Please try again." });
    },
  });

  function onClick() {
    if (!user) {
      void navigate({ href: `/sign-in?redirect=${encodeURIComponent(`/courses/${course.slug}`)}` });
      return;
    }
    if (enrolled) {
      void navigate({ to: "/learn/$slug", params: { slug: course.slug } });
      return;
    }
    if (course.isFree) {
      enroll.mutate(undefined, {
        onSuccess: () => {
          void navigate({ to: "/learn/$slug", params: { slug: course.slug } });
        },
      });
      return;
    }
    void navigate({ to: "/checkout/$slug", params: { slug: course.slug } });
  }

  const label = enrolled
    ? "Continue learning"
    : enroll.isPending
      ? "Enrolling…"
      : "Enroll in this course";

  return { label, onClick, disabled: enroll.isPending };
}
