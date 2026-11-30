import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { documents } from "@/lib/db/schema";
import { storeDocument } from "@/lib/storage/documents";
import { id } from "@/lib/ids";
import { enqueueJob } from "@/lib/jobs/queue";
import { audit } from "@/lib/audit";

export async function GET() {
  ensureBooted();
  try {
    const user = await requireUser();
    const db = getDb();
    const rows = await db
      .select()
      .from(documents)
      .where(eq(documents.userId, user.id))
      .orderBy(desc(documents.createdAt));
    return NextResponse.json({ documents: rows });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}

export async function POST(req: Request) {
  ensureBooted();
  try {
    const user = await requireUser();
    const form = await req.formData();
    const file = form.get("file");
    const caseId = form.get("caseId");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: "Max file size is 15MB" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const stored = await storeDocument(user.id, file.name, bytes);
    const docId = id("doc");
    const db = getDb();
    await db.insert(documents).values({
      id: docId,
      userId: user.id,
      caseId: typeof caseId === "string" && caseId ? caseId : null,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: stored.sizeBytes,
      storageKey: stored.storageKey,
      sha256: stored.sha256,
      status: "uploaded",
    });

    await enqueueJob("process_document", { documentId: docId });
    await audit("document.upload", {
      actorUserId: user.id,
      entityType: "document",
      entityId: docId,
      meta: { name: file.name, sha256: stored.sha256 },
    });

    return NextResponse.json({ ok: true, documentId: docId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
