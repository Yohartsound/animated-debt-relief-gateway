import { describe, expect, it } from "vitest";
import {
  buildReconciliationKey,
  classifyDebtEligibility,
  openEntityResearchWorkflow,
  searchCreditorDirectory,
} from "./directory";

describe("creditor directory & reconciliation", () => {
  it("searches synthetic directory without inventing entities", () => {
    const hits = searchCreditorDirectory("Acme");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].verificationStatus).toBe("synthetic_directory");
  });

  it("refuses merge on last-4 alone", () => {
    const r = buildReconciliationKey({ accountLast4: "4821" });
    expect(r.canMerge).toBe(false);
    expect(r.key).toBeNull();
  });

  it("allows merge with full account ref + owner", () => {
    const r = buildReconciliationKey({
      accountFullRef: "ACM-4821-XY",
      currentOwner: "Acme Recovery LLC",
    });
    expect(r.canMerge).toBe(true);
    expect(r.key).toContain("ACM-4821-XY");
  });

  it("flags unknown entities for research workflow", () => {
    const c = classifyDebtEligibility({
      onCreditReport: false,
      entityId: null,
      accountFullRef: "ZZ-1",
    });
    expect(c.needsResearch).toBe(true);
    const ticket = openEntityResearchWorkflow("Mystery Collections");
    expect(ticket.status).toBe("open");
    expect(ticket.checklist.length).toBeGreaterThan(2);
  });
});
