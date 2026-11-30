import { describe, expect, it } from "vitest";
import { LEGAL_KB, getCitation, formatCitationBlock } from "./kb";

describe("legal KB", () => {
  it("only includes entries with official urls and real-looking citations", () => {
    expect(LEGAL_KB.length).toBeGreaterThan(5);
    for (const c of LEGAL_KB) {
      expect(c.officialUrl.startsWith("https://")).toBe(true);
      expect(c.citation.length).toBeGreaterThan(5);
      expect(c.summary.toLowerCase()).not.toContain("guarantees removal");
    }
  });

  it("formats known citations and ignores unknown ids", () => {
    const known = getCitation("fdcpa-809-validation");
    expect(known?.citation).toContain("1692g");
    const block = formatCitationBlock(["fdcpa-809-validation", "not-real"]);
    expect(block).toContain("1692g");
    expect(block).not.toContain("not-real");
  });
});
