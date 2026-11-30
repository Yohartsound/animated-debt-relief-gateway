import { NextResponse } from "next/server";
import { analyzeConsumerDocument } from "@/lib/ai/report-analyzer";
import { AuthError, requireUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { rateLimit } from "@/lib/security/rate-limit";

/** Free for verified signed-in users — credit report / collection notice analyzer. */
export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    if (!user.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Verify your email before analyzing sensitive documents." },
        { status: 403 },
      );
    }
    const limited = rateLimit(`analyze:${user.id}`, 20, 60_000);
    if (!limited.ok) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const kindHint = String(form.get("kindHint") || "") as "credit_report" | "collection_notice" | "";
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    // Text/PDF OCR path: for demo without paid OCR, read text-ish bytes; OpenAI path handles PDFs when keyed.
    const text = buf.toString("utf8").replace(/\0/g, "").slice(0, 20000);
    const analysis = await analyzeConsumerDocument({
      fileName: file.name,
      text: text || `Binary upload ${file.name} (${file.type})`,
      kindHint: kindHint || undefined,
    });
    return NextResponse.json({ ok: true, analysis });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
