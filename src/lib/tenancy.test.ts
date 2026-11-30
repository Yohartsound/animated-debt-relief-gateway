import { describe, expect, it } from "vitest";
import { sanitizeConversionEvent } from "./tenancy";

describe("sanitizeConversionEvent", () => {
  it("strips unsafe referral characters and truncates state", () => {
    const clean = sanitizeConversionEvent({
      event: "signup_completed",
      referralCode: "partner<script>/x",
      state: "california",
    });
    expect(clean.referralCode).toBe("partnerscriptx");
    expect(clean.state).toBe("CA");
  });
});
