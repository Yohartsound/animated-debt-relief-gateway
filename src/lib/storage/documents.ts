import fs from "node:fs";
import path from "node:path";
import { decryptBuffer, encryptBuffer, sha256 } from "@/lib/crypto";
import { id } from "@/lib/ids";

export type StoredDocument = {
  storageKey: string;
  sha256: string;
  sizeBytes: number;
};

function rootDir(): string {
  const base =
    process.env.NETLIFY === "true" || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? path.join("/tmp", "aga-dispute-desk")
      : path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
  const dir = path.join(base, "documents");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function storeDocument(
  userId: string,
  fileName: string,
  data: Buffer,
): Promise<StoredDocument> {
  const key = `${userId}/${id("doc")}_${sanitize(fileName)}.enc`;
  const full = path.join(rootDir(), key);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  const encrypted = encryptBuffer(data);
  fs.writeFileSync(full, encrypted, "utf8");
  return {
    storageKey: key,
    sha256: sha256(data),
    sizeBytes: data.length,
  };
}

export async function readDocument(storageKey: string): Promise<Buffer> {
  const full = path.join(rootDir(), storageKey);
  const payload = fs.readFileSync(full, "utf8");
  return decryptBuffer(payload);
}

export async function deleteDocument(storageKey: string): Promise<void> {
  const full = path.join(rootDir(), storageKey);
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
}
