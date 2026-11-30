import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import {
  filterKnownCitationIds,
  runStructuredAi,
  sanitizeUntrustedText,
} from "@/lib/ai/openai-client";
import { corpusContextForTopics, knownProvisionIds } from "@/lib/legal/corpus";
import { getDb } from "@/lib/db/client";
import { assistantMemory, scheduledReviews } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const DISCLAIMER =
  "I can help you understand your case status, timeline, and document gaps. I do not give legal advice, and AGA Dispute Desk does not guarantee debt removal or credit score changes.";

const replySchema = z.object({
  content: z.string(),
  citationIds: z.array(z.string()).default([]),
  escalateCourtPapers: z.boolean().default(false),
  scheduleReviewInDays: z.number().int().min(0).max(90).nullable().default(null),
  memoryNotes: z.array(z.string()).default([]),
});

export async function assistantReply(opts: {
  userId: string;
  userMessage: string;
  caseContext: string;
  timelineContext?: string;
  docsNeededHints?: string;
  caseId?: string;
}): Promise<{ content: string; provider: "openai" | "demo"; escalateCourtPapers: boolean }> {
  const db = await getDb();
  const memoryRows = await db
    .select()
    .from(assistantMemory)
    .where(eq(assistantMemory.userId, opts.userId))
    .orderBy(desc(assistantMemory.createdAt))
    .limit(12);

  const memoryBlock = memoryRows.map((m) => `- (${m.kind}) ${m.content}`).join("\n");
  const rag = corpusContextForTopics(["validation", "collector", "dispute", "cra"], 6);
  const known = knownProvisionIds();
  const cleanMsg = sanitizeUntrustedText(opts.userMessage);

  const demoContent = `${DISCLAIMER}

Case status:
${opts.caseContext || "(no open cases yet)"}

Recent timeline:
${opts.timelineContext || "(no events)"}

Remembered notes:
${memoryBlock || "(none yet)"}

Document nudge: ${opts.docsNeededHints || "Upload collection notices and report excerpts when available."}

You asked: “${cleanMsg.trim()}”

Next steps usually: (1) finish identity + consent if pending, (2) approve any drafted letters, (3) upload replies when they arrive, (4) use Analyze on a case for citation-backed strategy. I only reference verified corpus citation ids (e.g. fdcpa-809-validation).`;

  const ai = await runStructuredAi({
    schema: replySchema,
    purpose: "assistant_reply",
    userId: opts.userId,
    tier: "default",
    instructions: `You are the AGA Dispute Desk personal assistant with isolated per-user memory.
Be calm and plain-language. Never invent success rates, testimonials, progress that did not happen, or statute citations outside the corpus.
If the user mentions court papers/summons/complaint, set escalateCourtPapers=true.
Only use citationIds from this corpus context:
${rag}
Case context (trusted DB):
${opts.caseContext}
Timeline:
${opts.timelineContext ?? ""}
Memory:
${memoryBlock}
Docs:
${opts.docsNeededHints ?? ""}
Return JSON {content, citationIds, escalateCourtPapers, scheduleReviewInDays, memoryNotes}.`,
    input: cleanMsg,
    demoFallback: () => ({
      content: demoContent,
      citationIds: ["fdcpa-809-validation"],
      escalateCourtPapers: /summons|complaint|court|lawsuit/i.test(cleanMsg),
      scheduleReviewInDays: null,
      memoryNotes: [],
    }),
  });

  const citationIds = filterKnownCitationIds(ai.data.citationIds, known);
  let content = ai.data.content;
  if (!content.includes("does not guarantee")) {
    content = `${content}\n\n—\n${DISCLAIMER}`;
  }
  if (citationIds.length) {
    content += `\n\nCited corpus ids: ${citationIds.join(", ")}`;
  }

  for (const note of ai.data.memoryNotes.slice(0, 3)) {
    if (!note.trim()) continue;
    await db.insert(assistantMemory).values({
      id: id("mem"),
      userId: opts.userId,
      caseId: opts.caseId ?? null,
      kind: "assistant_note",
      content: note.slice(0, 500),
    });
  }

  // Persist a short user-turn memory for continuity (isolated by userId)
  await db.insert(assistantMemory).values({
    id: id("mem"),
    userId: opts.userId,
    caseId: opts.caseId ?? null,
    kind: "user_turn",
    content: `User asked: ${cleanMsg.slice(0, 240)}`,
  });

  if (ai.data.escalateCourtPapers) {
    await db.insert(scheduledReviews).values({
      id: id("srv"),
      userId: opts.userId,
      caseId: opts.caseId ?? null,
      kind: "court_papers_escalation",
      dueAt: new Date().toISOString(),
      status: "due",
      payload: { reason: "assistant_detected_court_language" },
    });
  } else if (ai.data.scheduleReviewInDays && ai.data.scheduleReviewInDays > 0) {
    await db.insert(scheduledReviews).values({
      id: id("srv"),
      userId: opts.userId,
      caseId: opts.caseId ?? null,
      kind: "follow_up",
      dueAt: new Date(Date.now() + ai.data.scheduleReviewInDays * 86400_000).toISOString(),
      status: "scheduled",
      payload: { source: "assistant" },
    });
  }

  return {
    content,
    provider: ai.provider === "openai" ? "openai" : "demo",
    escalateCourtPapers: ai.data.escalateCourtPapers,
  };
}

export async function listAssistantMemory(userId: string, caseId?: string) {
  const db = await getDb();
  if (caseId) {
    return db
      .select()
      .from(assistantMemory)
      .where(and(eq(assistantMemory.userId, userId), eq(assistantMemory.caseId, caseId)))
      .orderBy(desc(assistantMemory.createdAt))
      .limit(40);
  }
  return db
    .select()
    .from(assistantMemory)
    .where(eq(assistantMemory.userId, userId))
    .orderBy(desc(assistantMemory.createdAt))
    .limit(40);
}
