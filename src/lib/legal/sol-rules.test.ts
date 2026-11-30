import { describe, expect, it } from "vitest";
import { checkSol } from "./sol-rules";

describe("SOL checker", () => {
  it("distinguishes missing date as uncertain without claiming safety", () => {
    const result = checkSol({ state: "CA", category: "credit_card" });
    expect(result.litigationStatus).toBe("uncertain");
    expect(result.missingInformation.length).toBeGreaterThan(0);
    expect(result.disclaimer.toLowerCase()).toContain("not legal advice");
    expect(result.reportingExpirationNote.toLowerCase()).toContain("fcra");
  });

  it("marks old reference dates likely outside modeled CA period", () => {
    const result = checkSol({
      state: "CA",
      category: "credit_card",
      referenceDate: "2005-01-01",
    });
    expect(result.litigationStatus).toBe("likely_outside");
    expect(result.enforceabilityNote.toLowerCase()).not.toContain("guaranteed");
  });

  it("keeps unknown states uncertain", () => {
    const result = checkSol({ state: "ZZ", category: "medical", referenceDate: "2020-01-01" });
    expect(result.litigationStatus).toBe("uncertain");
    expect(result.litigationSolYears).toBeNull();
  });
});
