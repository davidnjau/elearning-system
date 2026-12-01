import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, Smartphone, XCircle } from "lucide-react";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, featureHead } from "@/components/feature-ui";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";
import { Button } from "@/components/ui/button";
import { getCourse } from "@/lib/academy-data";
import type { SamplePaymentStatus } from "@/lib/learner-data";

export const Route = createFileRoute("/checkout/$slug")({
  head: ({ params }) =>
    featureHead(
      `Sample checkout: ${getCourse(params.slug)?.title ?? "Course unavailable"}`,
      "Sample Kenyan shilling checkout at CENTOP ACADEMY. No money is collected; enrollments last only for this visit.",
    ),
  component: SampleCheckout,
});

function SampleCheckout() {
  const { slug } = Route.useParams();
  const course = getCourse(slug);
  const { learner, checkout } = useSampleLearner();
  const [method, setMethod] = useState("mobile");
  const [result, setResult] = useState<{ learnerId: string; status: SamplePaymentStatus } | null>(
    null,
  );
  if (!course)
    return (
      <PageFrame>
        <section className="academy-feature wrap">
          <FeatureHeading
            title="Course unavailable"
            copy="This course isn't part of the sample library."
          />
          <Button asChild>
            <Link to="/courses">Explore courses</Link>
          </Button>
        </section>
      </PageFrame>
    );
  if (!learner)
    return (
      <PageFrame>
        <section className="sample-login-page wrap">
          <FeatureHeading
            title="Sample checkout"
            copy="Choose a sample learner. No money is collected or payment details requested."
          />
          <SampleLoginChoices />
        </section>
      </PageFrame>
    );
  const enrolled = learner.enrollments.some((item) => item.slug === slug);
  const status = result?.learnerId === learner.id ? result.status : null;
  const price = course.price === 0 ? "Free" : `KSh ${course.price.toLocaleString("en-KE")}`;
  function finish(outcome: SamplePaymentStatus) {
    if (!learner) return;
    checkout(slug, outcome);
    setResult({ learnerId: learner.id, status: outcome });
  }
  return (
    <PageFrame>
      <section className="academy-feature wrap">
        <Button variant="ghost" asChild>
          <Link to="/courses/$slug" params={{ slug }}>
            <ArrowLeft size={16} /> Course details
          </Link>
        </Button>
        <FeatureHeading
          title="Sample checkout"
          copy="No real gateway is connected. No money is collected, and enrollment lasts only for this visit."
        />
        <div className="checkout-layout">
          <section className="checkout-summary">
            <img src={course.image} alt={course.title} />
            <span className="eyebrow">{course.category}</span>
            <h2>{course.title}</h2>
            <p>{learner.name}</p>
            <dl>
              <div>
                <dt>Course fee</dt>
                <dd>{price}</dd>
              </div>
              <div>
                <dt>Currency</dt>
                <dd>KES</dd>
              </div>
              <div>
                <dt>Sample total</dt>
                <dd>{price}</dd>
              </div>
            </dl>
          </section>
          <section className="checkout-payment" aria-live="polite">
            {status === "confirmed" || enrolled ? (
              <>
                <CheckCircle2 size={36} className="text-primary" />
                <h2>{status === "confirmed" ? "Sample payment confirmed" : "Already enrolled"}</h2>
                <p>
                  {status === "confirmed"
                    ? `${price} · Simulated confirmation only. No charge was made.`
                    : "Your sample course is already in My learning."}
                </p>
                <div className="feature-actions">
                  <Button asChild>
                    <Link to="/learn/$slug" params={{ slug }}>
                      Start learning <ArrowRight size={16} />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/dashboard">My learning</Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                {status && (
                  <div role="status" className="checkout-outcome">
                    <XCircle size={22} />
                    <strong>
                      {status === "failed" ? "Sample payment failed" : "Sample payment cancelled"}
                    </strong>
                    <p>No charge was made and no enrollment was added.</p>
                  </div>
                )}
                <h2>{course.price === 0 ? "Free sample enrollment" : "Sample payment method"}</h2>
                {course.price > 0 && (
                  <div className="feature-actions" role="group" aria-label="Sample payment method">
                    <Button
                      variant={method === "mobile" ? "secondary" : "outline"}
                      aria-pressed={method === "mobile"}
                      onClick={() => setMethod("mobile")}
                    >
                      <Smartphone size={17} /> Mobile money
                    </Button>
                    <Button
                      variant={method === "card" ? "secondary" : "outline"}
                      aria-pressed={method === "card"}
                      onClick={() => setMethod("card")}
                    >
                      <CreditCard size={17} /> Card
                    </Button>
                  </div>
                )}
                <Button onClick={() => finish("confirmed")}>
                  {course.price === 0
                    ? "Confirm free sample enrollment"
                    : `Simulate payment · ${price}`}
                  <ArrowRight size={16} />
                </Button>
                <div className="feature-actions">
                  {course.price > 0 && (
                    <Button variant="outline" onClick={() => finish("failed")}>
                      Simulate failure
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => finish("cancelled")}>
                    Cancel checkout
                  </Button>
                </div>
              </>
            )}
          </section>
        </div>
      </section>
    </PageFrame>
  );
}
