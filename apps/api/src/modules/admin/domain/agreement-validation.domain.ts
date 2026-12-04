export interface ExistingAgreementRange {
  effectiveFrom: Date;
  effectiveTo: Date | null;
}

export interface CandidateAgreementRange {
  effectiveFrom: Date;
}

export type AgreementValidationResult = { ok: true } | { ok: false; reason: string };

/// Enforces "exactly one open-ended agreement per instructor; overlapping
/// ranges rejected" (spec Part C1) and "rate changes are never retroactive."
/// The service layer closes the prior open-ended row (sets its effectiveTo
/// to the new row's effectiveFrom) in the same transaction it inserts the
/// new one — so the only things this pure function needs to check are: the
/// new start date isn't in the past, and it doesn't fall inside any
/// already-closed historical range (which would only happen if agreements
/// were created out of chronological order).
export function validateNewAgreement(
  existing: ExistingAgreementRange[],
  candidate: CandidateAgreementRange,
  now: Date,
): AgreementValidationResult {
  if (candidate.effectiveFrom.getTime() < startOfDay(now).getTime()) {
    return { ok: false, reason: "effectiveFrom must be today or a future date" };
  }

  for (const range of existing) {
    const startsInsideClosedRange =
      range.effectiveTo !== null &&
      candidate.effectiveFrom.getTime() >= range.effectiveFrom.getTime() &&
      candidate.effectiveFrom.getTime() < range.effectiveTo.getTime();
    if (startsInsideClosedRange) {
      return { ok: false, reason: "effectiveFrom falls inside an existing agreement's range" };
    }
  }

  return { ok: true };
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
