import { describe, expect, it } from "vitest";

import { validateNewAgreement } from "./agreement-validation.domain.js";

const NOW = new Date("2027-01-10T00:00:00.000Z");

describe("validateNewAgreement", () => {
  it("accepts a first agreement starting today", () => {
    const result = validateNewAgreement([], { effectiveFrom: NOW }, NOW);
    expect(result.ok).toBe(true);
  });

  it("accepts a new agreement starting in the future, with no existing rows", () => {
    const result = validateNewAgreement(
      [],
      { effectiveFrom: new Date("2027-02-01T00:00:00.000Z") },
      NOW,
    );
    expect(result.ok).toBe(true);
  });

  it("rejects an effectiveFrom date in the past", () => {
    const result = validateNewAgreement(
      [],
      { effectiveFrom: new Date("2027-01-01T00:00:00.000Z") },
      NOW,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("today or a future date");
  });

  it("accepts a new agreement starting after the current open-ended one", () => {
    const result = validateNewAgreement(
      [{ effectiveFrom: new Date("2026-06-01T00:00:00.000Z"), effectiveTo: null }],
      { effectiveFrom: new Date("2027-02-01T00:00:00.000Z") },
      NOW,
    );
    expect(result.ok).toBe(true);
  });

  it("rejects an effectiveFrom that falls inside an already-closed historical range", () => {
    const result = validateNewAgreement(
      [
        {
          effectiveFrom: new Date("2026-01-01T00:00:00.000Z"),
          effectiveTo: new Date("2026-06-01T00:00:00.000Z"),
        },
      ],
      { effectiveFrom: new Date("2026-03-01T00:00:00.000Z") },
      new Date("2026-01-05T00:00:00.000Z"),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("inside an existing agreement's range");
  });

  it("accepts an effectiveFrom exactly at a closed range's end boundary", () => {
    const result = validateNewAgreement(
      [
        {
          effectiveFrom: new Date("2026-01-01T00:00:00.000Z"),
          effectiveTo: new Date("2026-06-01T00:00:00.000Z"),
        },
      ],
      { effectiveFrom: new Date("2026-06-01T00:00:00.000Z") },
      new Date("2026-01-05T00:00:00.000Z"),
    );
    expect(result.ok).toBe(true);
  });
});
