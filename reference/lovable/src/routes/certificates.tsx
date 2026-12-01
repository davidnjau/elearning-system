import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";
import { learnerCertificates } from "@/lib/academy-features";
export const Route = createFileRoute("/certificates")({
  head: () =>
    featureHead(
      "My certificates",
      "Browse illustrative completion certificates and sample public verification.",
    ),
  component: Certificates,
});
function Certificates() {
  const { learner } = useSampleLearner();
  const certificates = learner ? learnerCertificates(learner) : [];
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <FeatureHeading
          title="A record of your progress."
          copy="Illustrative completion certificates only. Not accredited or real credentials."
        />
        {!learner ? (
          <SampleLoginChoices />
        ) : certificates.length ? (
          <div className="feature-grid">
            {certificates.map((item) => (
              <article className="feature-item" key={item.id}>
                <Award size={32} className="text-primary" />
                <h2>{item.courseTitle}</h2>
                <p>Awarded to {item.learnerName} · Sample completion</p>
                <p className="certificate-id">{item.id}</p>
                <div className="feature-actions">
                  <Button asChild>
                    <Link to="/verify/$id" params={{ id: item.id }}>
                      View & verify <ArrowRight size={15} />
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <>
            <p className="feature-note">
              No completed courses yet. Finish a sample learning path to see its certificate.
            </p>
            <Button className="mt-5" asChild>
              <Link to="/dashboard">
                Continue learning <ArrowRight size={15} />
              </Link>
            </Button>
          </>
        )}
        <div className="feature-actions">
          <Button variant="outline" asChild>
            <Link to="/verify">Public verification</Link>
          </Button>
        </div>
      </section>
    </PageFrame>
  );
}
