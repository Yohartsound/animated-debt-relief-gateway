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
  ensureBooted();
  try {
    const user = await requireUser();
    const db = getDb();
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
  ensureBooted();
  try {
    const user = await requireUser();
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }
    const db = getDb();
    const userCases = await db.select().from(cases).where(eq(cases.userId, user.id));
    const context = userCases
      .slice(0, 8)
      .map(
        (c) =>
          `- ${c.title} (${c.status}) vs ${c.counterpartyName}${c.accountReference ? ` ref ${c.accountReference}` : ""}`,
      )
      .join("\n");

    await db.insert(messages).values({
      id: id("msg"),
      userId: user.id,
      caseId: body.data.caseId,
      role: "user",
      content: body.data.message,
    });

    const reply = await assistantReply({
      userMessage: body.data.message,
      caseContext: context,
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
