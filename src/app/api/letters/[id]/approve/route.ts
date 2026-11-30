import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { letters, timelineEvents } from "@/lib/db/schema";
import { enqueueJob } from "@/lib/jobs/queue";
import { id } from "@/lib/ids";
import { audit } from "@/lib/audit";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const { id: letterId } = await ctx.params;
    const db = await getDb();
    const rows = await db.select().from(letters).where(eq(letters.id, letterId)).limit(1);
    const letter = rows[0];
    if (!letter || letter.userId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (letter.status !== "pending_approval" && letter.status !== "draft") {
      return NextResponse.json({ error: "Letter cannot be approved in this state" }, { status: 400 });
    }

    await db
      .update(letters)
      .set({
        status: "approved",
        approvedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(letters.id, letterId));

    await enqueueJob("send_letter", { letterId });
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      caseId: letter.caseId,
      kind: "letter_approved",
      title: "Letter approved — queued for postal sandbox",
      detail: "Sandbox adapters do not physically mail letters.",
    });
    await audit("letter.approve", {
      actorUserId: user.id,
      entityType: "letter",
      entityId: letterId,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
