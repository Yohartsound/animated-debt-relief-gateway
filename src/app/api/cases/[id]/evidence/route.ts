import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { caseEvidence, cases, documents, timelineEvents } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const schema = z.object({
  documentId: z.string(),
  note: z.string().max(500).optional(),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const { id: caseId } = await ctx.params;
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid evidence link" }, { status: 400 });
    }
    const db = await getDb();
    const caseRows = await db.select().from(cases).where(eq(cases.id, caseId)).limit(1);
    const c = caseRows[0];
    if (!c || c.userId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const docs = await db
      .select()
      .from(documents)
      .where(and(eq(documents.id, body.data.documentId), eq(documents.userId, user.id)))
      .limit(1);
    if (!docs[0]) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await db.insert(caseEvidence).values({
      id: id("evd"),
      caseId,
      documentId: body.data.documentId,
      note: body.data.note,
    });
    await db
      .update(cases)
      .set({ status: "evidence_review", updatedAt: new Date().toISOString() })
      .where(eq(cases.id, caseId));
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      caseId,
      kind: "evidence_linked",
      title: "Evidence linked to case",
      detail: docs[0].originalName,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
