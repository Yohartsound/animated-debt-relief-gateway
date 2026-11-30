import { describe, expect, it } from "vitest";
import { analyzeDispute } from "./dispute-intelligence";
import { getCitation } from "@/lib/legal/kb";

describe("dispute intelligence", () => {
  it("returns verified citation ids only for collector cases", async () => {
    const result = await analyzeDispute({
      disputeType: "collector",
      counterpartyName: "Acme Recovery LLC",
      accountReference: null,
      amountCents: 10000,
      summary: "Need validation",
      documentExtractions: [],
    });
    expect(result.provider).toBe("rules");
    expect(result.recommendedLetter).toBe("debt_validation");
    expect(result.citationIds.length).toBeGreaterThan(0);
    for (const cid of result.citationIds) {
      expect(getCitation(cid)).toBeTruthy();
    }
    expect(result.findings.some((f) => f.kind === "missing_information")).toBe(true);
  });

  it("flags high-risk language for human review", async () => {
    const result = await analyzeDispute({
      disputeType: "collector",
      counterpartyName: "Acme",
      summary: "They threatened a lawsuit and wage garnishment",
      documentExtractions: [],
    });
    expect(result.needsHumanReview).toBe(true);
    expect(result.riskLevel).toBe("high");
  });
});
