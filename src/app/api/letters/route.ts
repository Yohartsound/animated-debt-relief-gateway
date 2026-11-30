import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { format } from "date-fns";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { cases, letters, timelineEvents, users } from "@/lib/db/schema";
import { getTemplate } from "@/lib/letters/templates";
import { id } from "@/lib/ids";
import { audit } from "@/lib/audit";

const schema = z.object({
  caseId: z.string(),
  templateKey: z.enum(["debt_validation", "cra_dispute"]),
  toName: z.string().min(2),
  toStreet: z.string().min(3),
  toCity: z.string().min(2),
  toState: z.string().length(2),
  toZip: z.string().min(5),
});

export async function GET() {
  await ensureBooted();
  try {
    const user = await requireUser();
    const db = await getDb();
    const rows = await db
      .select()
      .from(letters)
      .where(eq(letters.userId, user.id))
      .orderBy(desc(letters.createdAt));
    return NextResponse.json({ letters: rows });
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
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid letter request" }, { status: 400 });
    }
    const db = await getDb();
    const caseRows = await db.select().from(cases).where(eq(cases.id, body.data.caseId)).limit(1);
    const c = caseRows[0];
    if (!c || c.userId !== user.id) {
      return NextResponse.json({ error: "Case not found" }, { status: 404 });
    }
    const u = (await db.select().from(users).where(eq(users.id, user.id)).limit(1))[0];
    const template = getTemplate(body.data.templateKey);
    const html = template.render({
      customerName: u.fullName,
      customerStreet: u.mailingStreet ?? "",
      customerCity: u.mailingCity ?? "",
      customerState: u.mailingState ?? "",
      customerZip: u.mailingZip ?? "",
      counterpartyName: body.data.toName,
      accountReference: c.accountReference,
      amountCents: c.amountCents,
      caseTitle: c.title,
      today: format(new Date(), "MMMM d, yyyy"),
    });

    const letterId = id("ltr");
    await db.insert(letters).values({
      id: letterId,
      caseId: c.id,
      userId: user.id,
      templateKey: body.data.templateKey,
      subject: template.subject,
      bodyHtml: html,
      status: "pending_approval",
      toName: body.data.toName,
      toStreet: body.data.toStreet,
      toCity: body.data.toCity,
      toState: body.data.toState.toUpperCase(),
      toZip: body.data.toZip,
    });
    await db
      .update(cases)
      .set({ status: "awaiting_approval", updatedAt: new Date().toISOString() })
      .where(eq(cases.id, c.id));
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      caseId: c.id,
      kind: "letter_drafted",
      title: "Letter ready for your approval",
      detail: template.name,
    });
    await audit("letter.draft", {
      actorUserId: user.id,
      entityType: "letter",
      entityId: letterId,
    });
    return NextResponse.json({ ok: true, letterId });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
