import { describe, expect, it } from "vitest";
import { mockExtract } from "./document-extract";
import evalSet from "../../../evals/document-extraction.eval.json";

describe("mockExtract", () => {
  it("classifies collection notices", () => {
    const result = mockExtract("notice.txt", "collection demand letter");
    expect(result.provider).toBe("mock");
    expect(result.classification).toBe("collection_notice");
  });

  it("passes the bundled eval set", () => {
    for (const c of evalSet.cases) {
      const result = mockExtract(c.fileName, c.textHint);
      expect(result.classification, c.id).toBe(c.expectClassification);
    }
  });
});
