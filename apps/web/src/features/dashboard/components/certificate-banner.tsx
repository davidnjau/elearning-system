import type { CertificateStatus } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Award } from "lucide-react";

import { useRequestCertificate } from "../hooks/use-dashboard.js";

export function CertificateBanner({
  status,
  courseSlug,
}: {
  status: CertificateStatus | null;
  courseSlug: string;
}) {
  const requestCertificate = useRequestCertificate();
  if (!status) return null;

  if (status === "ISSUED") {
    return (
      <p className="dashboard-course-category">
        <Award size={14} /> Certificate ready
      </p>
    );
  }
  if (status === "PENDING") {
    return (
      <p className="dashboard-course-category">
        <Award size={14} /> Certificate under review by your instructor
      </p>
    );
  }
  if (status === "REJECTED") {
    return (
      <div className="approval-note">
        <p>Your certificate request wasn&apos;t approved.</p>
        <Button
          size="sm"
          variant="outline"
          disabled={requestCertificate.isPending}
          onClick={() => {
            requestCertificate.mutate(courseSlug);
          }}
        >
          {requestCertificate.isPending ? "Sending…" : "Ask again"}
        </Button>
      </div>
    );
  }
  return null;
}
