import { describe, expect, it } from "vitest";

import { hashLinkToken, validateLinkToken } from "./link-token.js";

describe("hashLinkToken", () => {
  it("is case-insensitive and trims whitespace", () => {
    expect(hashLinkToken("AbCd1234")).toBe(hashLinkToken(" abcd1234 "));
  });

  it("produces different hashes for different tokens", () => {
    expect(hashLinkToken("abcd1234")).not.toBe(hashLinkToken("abcd5678"));
  });
});

describe("validateLinkToken", () => {
  const NOW = new Date("2027-01-10T00:00:00.000Z");

  it("accepts an unconsumed, unexpired token", () => {
    const result = validateLinkToken(
      { expiresAt: new Date("2027-01-10T00:10:00.000Z"), consumedAt: null },
      NOW,
    );
    expect(result).toEqual({ ok: true });
  });

  it("rejects an already-consumed token", () => {
    const result = validateLinkToken(
      {
        expiresAt: new Date("2027-01-10T00:10:00.000Z"),
        consumedAt: new Date("2027-01-10T00:01:00.000Z"),
      },
      NOW,
    );
    expect(result).toEqual({ ok: false, reason: "used" });
  });

  it("rejects an expired token", () => {
    const result = validateLinkToken(
      { expiresAt: new Date("2027-01-09T00:00:00.000Z"), consumedAt: null },
      NOW,
    );
    expect(result).toEqual({ ok: false, reason: "expired" });
  });

  it("prioritizes 'used' over 'expired' when both are true", () => {
    const result = validateLinkToken(
      {
        expiresAt: new Date("2027-01-09T00:00:00.000Z"),
        consumedAt: new Date("2027-01-09T00:01:00.000Z"),
      },
      NOW,
    );
    expect(result).toEqual({ ok: false, reason: "used" });
  });
});
