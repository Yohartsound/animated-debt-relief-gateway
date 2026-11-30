import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { cases, replies, timelineEvents } from "@/lib/db/schema";
import { enqueueJob } from "@/lib/jobs/queue";
import { id } from "@/lib/ids";

const schema = z.object({
  caseId: z.string(),
  summary: z.string().min(5).max(4000),
  source: z.string().default("mail_scan"),
});

/** Simulate inbound reply intake (mailroom / scan) for demo without postal webhook credentials. */
export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid reply" }, { status: 400 });
    }
    const db = await getDb();
    const caseRows = await db.select().from(cases).where(eq(cases.id, body.data.caseId)).limit(1);
    const c = caseRows[0];
    if (!c || (user.role !== "admin" && c.userId !== user.id)) {
      return NextResponse.json({ error: "Case not found" }, { status: 404 });
    }

    const replyId = id("rpl");
    await db.insert(replies).values({
      id: replyId,
      caseId: c.id,
      summary: body.data.summary,
      source: body.data.source,
      reviewStatus: "pending",
    });
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: c.userId,
      caseId: c.id,
      kind: "reply_received",
      title: "Reply received for review",
      detail: body.data.summary.slice(0, 240),
    });
    await enqueueJob("review_reply", { replyId });
    return NextResponse.json({ ok: true, replyId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
