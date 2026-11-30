import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { exceptions, supportTickets, timelineEvents } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const schema = z.object({
  subject: z.string().min(3).max(160),
  body: z.string().min(5).max(4000),
});

export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid support request" }, { status: 400 });
    }
    const db = await getDb();
    const ticketId = id("tkt");
    await db.insert(supportTickets).values({
      id: ticketId,
      userId: user.id,
      subject: body.data.subject,
      body: body.data.body,
    });
    await db.insert(exceptions).values({
      id: id("exc"),
      userId: user.id,
      severity: "low",
      title: `Support: ${body.data.subject}`,
      detail: body.data.body,
    });
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      kind: "support_ticket",
      title: "Support request submitted",
      detail: body.data.subject,
    });
    return NextResponse.json({ ok: true, ticketId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
