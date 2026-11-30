import { describe, expect, it } from "vitest";
import { prioritizeDispute } from "./prioritization";
import { getCitation } from "@/lib/legal/kb";

describe("prioritization engine", () => {
  it("flags missing notice and uses only known citations", () => {
    const items = prioritizeDispute({
      disputeType: "collector",
      hasAccountRef: false,
      hasCollectionNotice: false,
      hasCreditReport: false,
    });
    expect(items.some((i) => i.category === "missing_evidence")).toBe(true);
    for (const item of items) {
      for (const id of item.legalAuthorityIds) {
        expect(getCitation(id)).toBeTruthy();
      }
      expect(item.confidence === "low" || item.confidence === "medium" || item.confidence === "high").toBe(
        true,
      );
    }
  });

  it("does not treat confidence as a success percentage field", () => {
    const items = prioritizeDispute({
      disputeType: "cra",
      hasAccountRef: true,
      hasCollectionNotice: true,
      hasCreditReport: true,
    });
    const blob = JSON.stringify(items).toLowerCase();
    expect(blob).not.toContain("success%");
    expect(items.some((i) => i.category === "reporting_accuracy")).toBe(true);
  });
});
