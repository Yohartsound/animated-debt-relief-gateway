import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import {
  caseEvidence,
  cases,
  documents,
  letters,
  replies,
  timelineEvents,
} from "@/lib/db/schema";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const db = await getDb();
    const rows = await db.select().from(cases).where(eq(cases.id, id)).limit(1);
    const c = rows[0];
    if (!c || (user.role !== "admin" && c.userId !== user.id)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const evidence = await db
      .select({
        id: caseEvidence.id,
        note: caseEvidence.note,
        document: documents,
      })
      .from(caseEvidence)
      .innerJoin(documents, eq(caseEvidence.documentId, documents.id))
      .where(eq(caseEvidence.caseId, id));
    const letterRows = await db
      .select()
      .from(letters)
      .where(eq(letters.caseId, id))
      .orderBy(desc(letters.createdAt));
    const replyRows = await db
      .select()
      .from(replies)
      .where(eq(replies.caseId, id))
      .orderBy(desc(replies.createdAt));
    const events = await db
      .select()
      .from(timelineEvents)
      .where(and(eq(timelineEvents.caseId, id)))
      .orderBy(desc(timelineEvents.createdAt));

    return NextResponse.json({
      case: c,
      evidence,
      letters: letterRows,
      replies: replyRows,
      timeline: events,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
