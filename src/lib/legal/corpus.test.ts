import { describe, expect, it } from "vitest";
import { LEGAL_CORPUS, getProvision, knownProvisionIds, searchCorpus } from "./corpus";

describe("legal corpus", () => {
  it("includes FDCPA/FCRA/Reg F/Reg V entries with source URLs", () => {
    expect(LEGAL_CORPUS.length).toBeGreaterThan(15);
    for (const p of LEGAL_CORPUS) {
      expect(p.sourceUrl.startsWith("http")).toBe(true);
      expect(p.retrievalDate).toBeTruthy();
      expect(p.corpusVersion).toBeTruthy();
      expect(["unverified", "human_reviewed", "stale"]).toContain(p.verificationStatus);
    }
    expect(getProvision("fdcpa-809-validation")?.citation).toContain("1692g");
    expect(getProvision("fcra-611-dispute")?.citation).toContain("1681i");
  });

  it("search returns known ids only", () => {
    const hits = searchCorpus("validation");
    expect(hits.some((h) => h.id === "fdcpa-809-validation")).toBe(true);
    const known = knownProvisionIds();
    expect(known.has("not-a-real-cite")).toBe(false);
  });

  it("rejects hallucinated citation ids via known set", () => {
    const known = knownProvisionIds();
    expect(known.has("made-up-statute-999")).toBe(false);
  });
});
