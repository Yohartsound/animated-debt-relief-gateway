import { describe, expect, it } from "vitest";
import { checkSol, listSolStates, SOL_RULES } from "./sol-rules";

describe("SOL checker", () => {
  it("covers all 50 states + DC as educational_unverified", () => {
    expect(SOL_RULES.length).toBe(51);
    expect(listSolStates().every((s) => s.coverageStatus === "educational_unverified")).toBe(true);
  });

  it("distinguishes missing date as uncertain without claiming safety", () => {
    const result = checkSol({ state: "CA", category: "credit_card" });
    expect(result.litigationStatus).toBe("uncertain");
    expect(result.missingInformation.length).toBeGreaterThan(0);
    expect(result.disclaimer.toLowerCase()).toContain("not legal advice");
    expect(result.reportingExpirationNote.toLowerCase()).toContain("fcra");
    expect(result.coverageStatus).toBe("educational_unverified");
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

  it("keeps unknown states uncertain and asks to escalate", () => {
    const result = checkSol({ state: "ZZ", category: "medical", referenceDate: "2020-01-01" });
    expect(result.litigationStatus).toBe("uncertain");
    expect(result.litigationSolYears).toBeNull();
    expect(result.uncertainty.join(" ").toLowerCase()).toContain("escalate");
  });
});
