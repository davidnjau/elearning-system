import { Button } from "@centop/ui";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { useConfirmEnrollment } from "../../features/checkout/hooks/use-checkout.js";
import {
  courseDetailQueryOptions,
  useCourseDetail,
} from "../../features/course-detail/hooks/use-course-detail.js";
import { useEnrollmentStatus } from "../../features/course-detail/hooks/use-enrollment-status.js";

export const Route = createFileRoute("/checkout/$slug")({
  beforeLoad: ({ context, location }) => {
    // redirect() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  loader: async ({ context, params }) => {
    const course = await context.queryClient.query({
      ...courseDetailQueryOptions(params.slug),
      staleTime: "static",
    });
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!course) throw notFound();
    // Free courses enroll straight from the course page — checkout is for paid courses only.
    if (course.isFree) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: "/learn/$slug", params: { slug: params.slug } });
    }
    return course;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Checkout: ${loaderData.title} · CENTOP ACADEMY` : "Checkout" }],
  }),
  component: CheckoutPage,
  notFoundComponent: CheckoutNotFound,
});

function CheckoutPage() {
  const { slug } = Route.useParams();
  const { data: course } = useCourseDetail(slug);
  const { data: enrolled } = useEnrollmentStatus(slug);
  const confirmEnrollment = useConfirmEnrollment(slug);

  if (!course) return null;

  const feeLabel = `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`;

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <Button variant="ghost" asChild>
          <Link to="/courses/$slug" params={{ slug }}>
            <ArrowLeft size={16} /> Course details
          </Link>
        </Button>
        <div className="checkout-layout">
          <section className="checkout-summary">
            <img
              src={course.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
              alt={course.title}
            />
            <span className="eyebrow">{course.category.name}</span>
            <h2>{course.title}</h2>
            <dl>
              <div>
                <dt>Course fee</dt>
                <dd>{feeLabel}</dd>
              </div>
              <div>
                <dt>Currency</dt>
                <dd>KES</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{feeLabel}</dd>
              </div>
            </dl>
          </section>
          <section className="checkout-payment" aria-live="polite">
            {enrolled || confirmEnrollment.isSuccess ? (
              <>
                <CheckCircle2 size={36} className="text-primary" />
                <h2>You&apos;re enrolled.</h2>
                <p>Head to the course player to start learning.</p>
                <Button asChild>
                  <Link to="/learn/$slug" params={{ slug }}>
                    Start learning
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <div className="checkout-outcome" role="status">
                  <AlertTriangle size={20} />
                  <strong>Payment not yet connected</strong>
                  <p>
                    There&apos;s no real payment gateway wired up yet. Confirming below enrolls you
                    directly — no charge is made.
                  </p>
                </div>
                <h2>Confirm enrollment · {feeLabel}</h2>
                <Button
                  disabled={confirmEnrollment.isPending}
                  onClick={() => {
                    confirmEnrollment.mutate();
                  }}
                >
                  {confirmEnrollment.isPending ? "Enrolling…" : `Confirm enrollment · ${feeLabel}`}
                </Button>
              </>
            )}
          </section>
        </div>
      </section>
    </AppPageFrame>
  );
}

function CheckoutNotFound() {
  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <span className="eyebrow">A little detour</span>
        <h1>That course isn&apos;t available.</h1>
        <Button asChild>
          <Link to="/courses">Explore courses</Link>
        </Button>
      </section>
    </AppPageFrame>
  );
}
