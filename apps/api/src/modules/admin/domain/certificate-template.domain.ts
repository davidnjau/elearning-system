import type { CertificateTemplate, InstructorAffiliationType } from "@centop/db";

export interface CertificateTemplateCourseInput {
  certificateTemplateOverride: CertificateTemplate | null;
  partnerId: string | null;
}

export interface CertificateTemplateInstructorInput {
  affiliationType: InstructorAffiliationType;
  partnerId: string | null;
}

export interface ResolvedCertificateTemplate {
  template: CertificateTemplate;
  partnerId: string | null;
}

/// A course's certificate template is derived from its instructor's
/// affiliation unless the course carries an explicit override — see the
/// plan's open decision #4 for why an override field exists alongside pure
/// derivation (a course can be contractually co-branded independent of the
/// teaching instructor's own current affiliation). Assignment only: no PDF
/// rendering of these templates exists yet.
export function resolveCertificateTemplate(
  course: CertificateTemplateCourseInput,
  instructor: CertificateTemplateInstructorInput,
): ResolvedCertificateTemplate {
  if (course.certificateTemplateOverride) {
    return { template: course.certificateTemplateOverride, partnerId: course.partnerId };
  }

  switch (instructor.affiliationType) {
    case "CENTAFRIQUE":
    case "INDIVIDUAL":
      return { template: "CENTAFRIQUE_OWNED", partnerId: null };
    case "PARTNER":
      return { template: "CENTAFRIQUE_PARTNER", partnerId: instructor.partnerId };
  }
}
