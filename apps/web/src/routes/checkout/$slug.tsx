import type { PaymentInstructions } from "@centop/contracts";
import { Button } from "@centop/ui";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useState } from "react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import {
  useCreatePaymentClaim,
  usePaymentClaim,
  useSubmitMpesaReference,
} from "../../features/checkout/hooks/use-checkout.js";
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
  const { data: claim, isLoading: claimLoading } = usePaymentClaim(slug);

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
            {enrolled || claim?.status === "APPROVED" ? (
              <EnrolledPanel slug={slug} />
            ) : claimLoading ? null : (
              <PaymentPanel slug={slug} feeLabel={feeLabel} claim={claim ?? null} />
            )}
          </section>
        </div>
      </section>
    </AppPageFrame>
  );
}

function EnrolledPanel({ slug }: { slug: string }) {
  return (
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
  );
}

function PaymentPanel({
  slug,
  feeLabel,
  claim,
}: {
  slug: string;
  feeLabel: string;
  claim: PaymentInstructions | null;
}) {
  const createClaim = useCreatePaymentClaim(slug);

  if (!claim || claim.status === "REJECTED") {
    return (
      <>
        <div className="checkout-outcome" role="status">
          <AlertTriangle size={20} />
          <strong>No payment gateway yet — pay by M-Pesa paybill</strong>
          <p>
            You&apos;ll get a paybill number, a one-time account number, and the amount to pay. Once
            paid, come back here and enter your M-Pesa reference — an admin reviews it before
            you&apos;re enrolled.
          </p>
        </div>
        {claim?.status === "REJECTED" && (
          <div className="checkout-outcome checkout-outcome-rejected" role="status">
            <XCircle size={20} />
            <strong>Your last payment wasn&apos;t approved</strong>
            {claim.decisionNote && <p>{claim.decisionNote}</p>}
            <p>Starting over below gives you a fresh account number to pay into.</p>
          </div>
        )}
        {createClaim.isError && (
          <div className="auth-card-error" role="alert">
            {createClaim.error.message}
          </div>
        )}
        <h2>
          {claim?.status === "REJECTED" ? "Try again" : "Pay with M-Pesa"} · {feeLabel}
        </h2>
        <Button
          disabled={createClaim.isPending}
          onClick={() => {
            createClaim.mutate();
          }}
        >
          {createClaim.isPending ? "Setting up…" : `Get payment instructions · ${feeLabel}`}
        </Button>
      </>
    );
  }

  return <ClaimInstructions slug={slug} claim={claim} />;
}

function ClaimInstructions({ slug, claim }: { slug: string; claim: PaymentInstructions }) {
  const [reference, setReference] = useState(claim.mpesaReference ?? "");
  const submitReference = useSubmitMpesaReference(slug);
  const awaitingReview = Boolean(claim.mpesaReference);

  return (
    <>
      <h2>M-Pesa payment instructions</h2>
      <dl className="checkout-mpesa-instructions">
        <div>
          <dt>Paybill number</dt>
          <dd>{claim.paybillNumber ?? "Not set — contact support"}</dd>
        </div>
        <div>
          <dt>Account number</dt>
          <dd>{claim.accountNumber}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>KSh {claim.amountKsh.toLocaleString("en-KE")}</dd>
        </div>
      </dl>

      {awaitingReview ? (
        <div className="checkout-outcome" role="status">
          <Clock3 size={20} />
          <strong>Under review</strong>
          <p>
            We&apos;ve got your M-Pesa reference ({claim.mpesaReference}) — an admin will confirm
            your payment soon. You can update the reference below if you made a mistake.
          </p>
        </div>
      ) : (
        <p className="feature-note">
          Once you&apos;ve paid, enter the M-Pesa reference from your confirmation SMS below.
        </p>
      )}

      {submitReference.isError && (
        <div className="auth-card-error" role="alert">
          {submitReference.error.message}
        </div>
      )}

      <label className="builder-field">
        M-Pesa reference
        <input
          value={reference}
          onChange={(event) => {
            setReference(event.target.value);
          }}
          placeholder="e.g. QFT1ABCD23"
        />
      </label>
      <Button
        disabled={!reference.trim() || submitReference.isPending}
        onClick={() => {
          submitReference.mutate(reference.trim());
        }}
      >
        {submitReference.isPending
          ? "Submitting…"
          : awaitingReview
            ? "Update reference"
            : "I've paid — submit reference"}
      </Button>
    </>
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
