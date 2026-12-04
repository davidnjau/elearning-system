import { describe, expect, it } from "vitest";

import { resolveCertificateTemplate } from "./certificate-template.domain.js";

describe("resolveCertificateTemplate", () => {
  it("resolves an Individual instructor's course to Centafrique-owned", () => {
    const result = resolveCertificateTemplate(
      { certificateTemplateOverride: null, partnerId: null },
      { affiliationType: "INDIVIDUAL", partnerId: null },
    );
    expect(result).toEqual({ template: "CENTAFRIQUE_OWNED", partnerId: null });
  });

  it("resolves a Centafrique-affiliated instructor's course to Centafrique-owned", () => {
    const result = resolveCertificateTemplate(
      { certificateTemplateOverride: null, partnerId: null },
      { affiliationType: "CENTAFRIQUE", partnerId: null },
    );
    expect(result).toEqual({ template: "CENTAFRIQUE_OWNED", partnerId: null });
  });

  it("resolves a Partner-affiliated instructor's course to Centafrique+Partner, carrying the partner id", () => {
    const result = resolveCertificateTemplate(
      { certificateTemplateOverride: null, partnerId: null },
      { affiliationType: "PARTNER", partnerId: "partner-1" },
    );
    expect(result).toEqual({ template: "CENTAFRIQUE_PARTNER", partnerId: "partner-1" });
  });

  it("prefers the course's override over the instructor's affiliation", () => {
    const result = resolveCertificateTemplate(
      { certificateTemplateOverride: "PARTNER_ONLY", partnerId: "partner-2" },
      { affiliationType: "INDIVIDUAL", partnerId: null },
    );
    expect(result).toEqual({ template: "PARTNER_ONLY", partnerId: "partner-2" });
  });

  it("carries the course's own partnerId when overridden, not the instructor's", () => {
    const result = resolveCertificateTemplate(
      { certificateTemplateOverride: "CENTAFRIQUE_PARTNER", partnerId: "partner-3" },
      { affiliationType: "PARTNER", partnerId: "partner-1" },
    );
    expect(result).toEqual({ template: "CENTAFRIQUE_PARTNER", partnerId: "partner-3" });
  });
});
