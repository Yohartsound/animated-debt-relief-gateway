import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { decryptBuffer, encryptBuffer, sha256 } from "@/lib/crypto";
import { id } from "@/lib/ids";

export type StoredDocument = {
  storageKey: string;
  sha256: string;
  sizeBytes: number;
  provider: "local" | "supabase";
};

function localRoot(): string {
  const base =
    process.env.NETLIFY === "true" || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL
      ? path.join("/tmp", "aga-dispute-desk")
      : path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
  const dir = path.join(base, "documents");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function supabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      process.env.SUPABASE_STORAGE_BUCKET?.trim(),
  );
}

function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
}

export async function storeDocument(
  userId: string,
  fileName: string,
  data: Buffer,
): Promise<StoredDocument> {
  const key = `${userId}/${id("doc")}_${sanitize(fileName)}.enc`;
  const encrypted = encryptBuffer(data);
  const digest = sha256(data);

  if (supabaseConfigured()) {
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
    const bucket = process.env.SUPABASE_STORAGE_BUCKET!;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(key, Buffer.from(encrypted, "utf8"), {
        contentType: "application/octet-stream",
        upsert: false,
      });
    if (error) throw new Error(`Supabase storage upload failed: ${error.message}`);
    return {
      storageKey: key,
      sha256: digest,
      sizeBytes: data.length,
      provider: "supabase",
    };
  }

  const full = path.join(localRoot(), key);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, encrypted, "utf8");
  return {
    storageKey: key,
    sha256: digest,
    sizeBytes: data.length,
    provider: "local",
  };
}

export async function readDocument(
  storageKey: string,
  provider: string = "local",
): Promise<Buffer> {
  if (provider === "supabase" || (provider === "local" && supabaseConfigured() && storageKey.includes("/"))) {
    if (supabaseConfigured() && provider === "supabase") {
      const supabase = createClient(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
      );
      const bucket = process.env.SUPABASE_STORAGE_BUCKET!;
      const { data, error } = await supabase.storage.from(bucket).download(storageKey);
      if (error || !data) throw new Error(error?.message ?? "Download failed");
      const text = await data.text();
      return decryptBuffer(text);
    }
  }

  const full = path.join(localRoot(), storageKey);
  const payload = fs.readFileSync(full, "utf8");
  return decryptBuffer(payload);
}

export async function deleteDocument(
  storageKey: string,
  provider: string = "local",
): Promise<void> {
  if (provider === "supabase" && supabaseConfigured()) {
    const supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
    await supabase.storage.from(process.env.SUPABASE_STORAGE_BUCKET!).remove([storageKey]);
    return;
  }
  const full = path.join(localRoot(), storageKey);
  if (fs.existsSync(full)) fs.unlinkSync(full);
}

export function storageProviderStatus(): "supabase" | "local" {
  return supabaseConfigured() ? "supabase" : "local";
}
