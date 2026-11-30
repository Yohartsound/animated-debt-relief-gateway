import { describe, expect, it } from "vitest";
import { decryptBuffer, encryptBuffer, sha256 } from "./crypto";

describe("document crypto", () => {
  it("round-trips AES-GCM payloads", () => {
    const plain = Buffer.from("sensitive dispute document");
    const enc = encryptBuffer(plain);
    expect(enc.split(":")).toHaveLength(3);
    expect(decryptBuffer(enc).toString("utf8")).toBe(plain.toString("utf8"));
  });

  it("hashes stably", () => {
    expect(sha256("abc")).toBe(sha256("abc"));
    expect(sha256("abc")).not.toBe(sha256("abd"));
  });
});
