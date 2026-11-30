import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { assistantReply } from "@/lib/ai/assistant";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { cases, messages } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const schema = z.object({
  message: z.string().min(1).max(4000),
  caseId: z.string().optional(),
});

export async function GET() {
  await ensureBooted();
  try {
    const user = await requireUser();
    const db = await getDb();
    const rows = await db
      .select()
      .from(messages)
      .where(eq(messages.userId, user.id))
      .orderBy(desc(messages.createdAt))
      .limit(40);
    return NextResponse.json({ messages: rows.reverse() });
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
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }
    const db = await getDb();
    const userCases = await db.select().from(cases).where(eq(cases.userId, user.id));
    const context = userCases
      .slice(0, 8)
      .map(
        (c) =>
          `- ${c.title} (${c.status}) vs ${c.counterpartyName}${c.accountReference ? ` ref ${c.accountReference}` : ""}`,
      )
      .join("\n");

    const { timelineEvents, documents } = await import("@/lib/db/schema");
    const { desc } = await import("drizzle-orm");
    const events = await db
      .select()
      .from(timelineEvents)
      .where(eq(timelineEvents.userId, user.id))
      .orderBy(desc(timelineEvents.createdAt))
      .limit(8);
    const docs = await db.select().from(documents).where(eq(documents.userId, user.id));
    const hasReport = docs.some((d) => d.classification === "credit_report");
    const hasNotice = docs.some((d) => d.classification === "collection_notice");

    await db.insert(messages).values({
      id: id("msg"),
      userId: user.id,
      caseId: body.data.caseId,
      role: "user",
      content: body.data.message,
    });

    const reply = await assistantReply({
      userId: user.id,
      userMessage: body.data.message,
      caseId: body.data.caseId,
      caseContext: context,
      timelineContext: events.map((e) => `${e.createdAt}: ${e.title}`).join("\n"),
      docsNeededHints: [
        !hasNotice ? "Collection notice not uploaded yet." : null,
        !hasReport ? "Credit report excerpt not uploaded yet." : null,
      ]
        .filter(Boolean)
        .join(" "),
    });

    const assistantId = id("msg");
    await db.insert(messages).values({
      id: assistantId,
      userId: user.id,
      caseId: body.data.caseId,
      role: "assistant",
      content: reply.content,
      provider: reply.provider,
    });

    return NextResponse.json({
      ok: true,
      reply: reply.content,
      provider: reply.provider,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
