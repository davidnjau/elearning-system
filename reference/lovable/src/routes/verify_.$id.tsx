import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Printer, Copy, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { useSampleLearner } from "@/components/sample-learner";
import { findSampleCertificate } from "@/lib/academy-features";
export const Route = createFileRoute("/verify_/$id")({
  head: () =>
    featureHead(
      "Certificate verification result",
      "Public verification of an illustrative sample completion certificate.",
    ),
  component: CertificateResult,
});
function CertificateResult() {
  const { id } = Route.useParams();
  const { learner } = useSampleLearner();
  const certificate = findSampleCertificate(id, learner);
  const [copyStatus, setCopyStatus] = useState("");
  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <FeatureHeading
          title={certificate ? "Sample record found." : "Certificate not found."}
          copy={
            certificate
              ? "Illustrative record only · Not a real credential or accreditation."
              : "Check the certificate ID and try again. Newly completed sample certificates last only for this visit."
          }
        />
        {certificate && (
          <>
            <div className="certificate-sheet">
              <Award size={48} />
              <span className="eyebrow">Sample completion record</span>
              <h2 className="certificate-brand">CENTOP ACADEMY</h2>
              <h2>Certificate of completion</h2>
              <p>This illustrative certificate is presented to</p>
              <h3>{certificate.learnerName}</h3>
              <p>For completing all sample lessons in</p>
              <h2>{certificate.courseTitle}</h2>
              <p>
                <ShieldCheck className="inline-block text-primary" size={18} /> Sample completion
                record found
              </p>
              <p className="certificate-id">{certificate.id}</p>
              <p>Demonstration only · no real qualification</p>
            </div>
            <div className="feature-actions">
              <Button onClick={() => window.print()}>
                <Printer size={16} /> Print / save PDF
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setCopyStatus("Link copied");
                  } catch {
                    setCopyStatus("Copy the address from your browser");
                  }
                }}
              >
                <Copy size={16} /> Copy verification link
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/courses/$slug" params={{ slug: certificate.courseSlug }}>
                  View course
                </Link>
              </Button>
            </div>
            <p className="feature-note" role="status">
              {copyStatus}
            </p>
          </>
        )}
        <Button variant="outline" asChild>
          <Link to="/verify">Look up another certificate</Link>
        </Button>
      </section>
    </PageFrame>
  );
}
