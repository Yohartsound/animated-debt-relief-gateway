import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { cases, timelineEvents } from "@/lib/db/schema";
import { id } from "@/lib/ids";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  title: z.string().min(3).max(160),
  disputeType: z.enum(["collector", "cra", "furnisher", "other"]),
  counterpartyName: z.string().min(2).max(160),
  accountReference: z.string().optional(),
  amountCents: z.number().int().nonnegative().optional(),
  summary: z.string().max(2000).optional(),
});

export async function GET() {
  await ensureBooted();
  try {
    const user = await requireUser();
    const db = await getDb();
    const rows = await db
      .select()
      .from(cases)
      .where(eq(cases.userId, user.id))
      .orderBy(desc(cases.updatedAt));
    return NextResponse.json({ cases: rows });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}

export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const body = createSchema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid case data" }, { status: 400 });
    }
    const caseId = id("case");
    const db = await getDb();
    await db.insert(cases).values({
      id: caseId,
      userId: user.id,
      title: body.data.title,
      disputeType: body.data.disputeType,
      counterpartyName: body.data.counterpartyName,
      accountReference: body.data.accountReference,
      amountCents: body.data.amountCents,
      summary: body.data.summary,
      status: "intake",
      nextActionAt: new Date(Date.now() + 3 * 86400_000).toISOString(),
    });
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      caseId,
      kind: "case_created",
      title: `Case opened: ${body.data.title}`,
      detail: `Counterparty: ${body.data.counterpartyName}`,
    });
    await audit("case.create", {
      actorUserId: user.id,
      entityType: "case",
      entityId: caseId,
    });
    return NextResponse.json({ ok: true, caseId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
