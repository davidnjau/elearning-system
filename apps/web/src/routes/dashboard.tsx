import { Button, Progress } from "@centop/ui";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { AppPageFrame } from "../components/app-page-frame.js";
import { CertificateBanner } from "../features/dashboard/components/certificate-banner.js";
import { dashboardQueryOptions, useDashboard } from "../features/dashboard/hooks/use-dashboard.js";
import { NotificationPreferencesCard } from "../features/whatsapp/components/notification-preferences-card.js";

const FORMAT_LABEL: Record<string, string> = {
  SELF_PACED: "Self-paced",
  LIVE: "Live",
  HYBRID: "Hybrid",
};

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ context, location }) => {
    // redirect() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  loader: ({ context }) =>
    context.queryClient.query({ ...dashboardQueryOptions, staleTime: "static" }),
  head: () => ({ meta: [{ title: "My learning · CENTOP ACADEMY" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data } = useDashboard();
  const { user } = Route.useRouteContext();

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">My learning</span>
            <h1>
              {data.enrollments.length === 0 ? "Welcome" : "Welcome back"},{" "}
              {user?.name ?? "learner"}.
            </h1>
            <p>A little progress today. A bigger possibility tomorrow.</p>
          </div>
        </div>
        {data.enrollments.length === 0 ? (
          <div className="dashboard-empty">
            <CheckCircle2 size={28} />
            <h3>No courses yet.</h3>
            <p>Explore the catalogue and enroll in your first course.</p>
            <Button asChild className="mt-5">
              <Link to="/courses">
                Explore courses <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="dashboard-course-list">
            {data.enrollments.map((enrollment) => (
              <article className="dashboard-course" key={enrollment.courseSlug}>
                <img
                  src={enrollment.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
                  alt={enrollment.courseTitle}
                  width={340}
                  height={450}
                />
                <div className="dashboard-course-body">
                  <span className="dashboard-course-category">
                    {enrollment.categoryName} ·{" "}
                    {FORMAT_LABEL[enrollment.format] ?? enrollment.format}
                  </span>
                  <h3>
                    <Link to="/courses/$slug" params={{ slug: enrollment.courseSlug }}>
                      {enrollment.courseTitle}
                    </Link>
                  </h3>
                  <div className="dashboard-progress-label">
                    <span>
                      {enrollment.completedLessonCount} of {enrollment.totalLessonCount} lessons
                    </span>
                    <strong>{enrollment.percentComplete}% complete</strong>
                  </div>
                  <Progress
                    value={enrollment.percentComplete}
                    aria-label={`${enrollment.courseTitle} progress: ${String(enrollment.percentComplete)}%`}
                  />
                  <CertificateBanner
                    status={enrollment.certificateStatus}
                    courseSlug={enrollment.courseSlug}
                  />
                  <div className="dashboard-course-footer">
                    <p>
                      {enrollment.nextLessonTitle ? "Up next" : "Course complete"}
                      <strong>{enrollment.nextLessonTitle ?? "All lessons completed"}</strong>
                    </p>
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/learn/$slug" params={{ slug: enrollment.courseSlug }}>
                        {enrollment.percentComplete === 100
                          ? "Review lessons"
                          : "Continue learning"}{" "}
                        <ArrowRight size={14} />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <NotificationPreferencesCard />
      </section>
    </AppPageFrame>
  );
}
