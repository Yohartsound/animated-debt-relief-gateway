import { eq } from "drizzle-orm";
import { extractDocument } from "@/lib/ai/document-extract";
import { getDb } from "@/lib/db/client";
import {
  cases,
  documents,
  exceptions,
  letters,
  reminders,
  replies,
  timelineEvents,
} from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/send";
import { id } from "@/lib/ids";
import { sendViaLob } from "@/lib/postal/lob";
import { readDocument } from "@/lib/storage/documents";

export async function handleJob(
  type: string,
  payload: Record<string, unknown>,
): Promise<void> {
  switch (type) {
    case "process_document":
      await processDocument(String(payload.documentId));
      return;
    case "send_letter":
      await sendLetterJob(String(payload.letterId));
      return;
    case "review_reply":
      await reviewReply(String(payload.replyId));
      return;
    case "send_reminder":
      await sendReminder(String(payload.reminderId));
      return;
    case "tick_automation":
      await tickAutomation();
      return;
    default:
      throw new Error(`Unknown job type: ${type}`);
  }
}

async function processDocument(documentId: string) {
  const db = await getDb();
  const rows = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1);
  const doc = rows[0];
  if (!doc) throw new Error("Document not found");

  await db
    .update(documents)
    .set({ status: "processing" })
    .where(eq(documents.id, documentId));

  try {
    const bytes = await readDocument(doc.storageKey, doc.storageProvider);
    const textHint =
      doc.mimeType.startsWith("text/") || doc.originalName.endsWith(".txt")
        ? bytes.toString("utf8")
        : undefined;
    const result = await extractDocument({
      fileName: doc.originalName,
      mimeType: doc.mimeType,
      bytes,
      textHint,
    });
    await db
      .update(documents)
      .set({
        status: "processed",
        classification: result.classification,
        extractionJson: result as unknown as Record<string, unknown>,
        extractionProvider: result.provider,
      })
      .where(eq(documents.id, documentId));

    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: doc.userId,
      caseId: doc.caseId,
      kind: "document_processed",
      title: `Document processed: ${doc.originalName}`,
      detail: `Classification: ${result.classification} (provider: ${result.provider})`,
    });
  } catch (err) {
    await db.update(documents).set({ status: "failed" }).where(eq(documents.id, documentId));
    await db.insert(exceptions).values({
      id: id("exc"),
      userId: doc.userId,
      caseId: doc.caseId,
      severity: "medium",
      title: `Document processing failed: ${doc.originalName}`,
      detail: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }
}

async function sendLetterJob(letterId: string) {
  const db = await getDb();
  const rows = await db.select().from(letters).where(eq(letters.id, letterId)).limit(1);
  const letter = rows[0];
  if (!letter) throw new Error("Letter not found");
  if (letter.status !== "approved" && letter.status !== "queued") {
    throw new Error(`Letter not sendable: ${letter.status}`);
  }

  await db.update(letters).set({ status: "queued" }).where(eq(letters.id, letterId));

  const result = await sendViaLob(
    {
      name: letter.toName,
      street: letter.toStreet,
      city: letter.toCity,
      state: letter.toState,
      zip: letter.toZip,
    },
    letter.bodyHtml,
  );

  await db
    .update(letters)
    .set({
      status: "sent",
      sentAt: new Date().toISOString(),
      provider: result.provider,
      providerRef: result.providerRef,
      proofUrl: result.proofUrl,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(letters.id, letterId));

  await db
    .update(cases)
    .set({ status: "awaiting_reply", updatedAt: new Date().toISOString() })
    .where(eq(cases.id, letter.caseId));

  await db.insert(timelineEvents).values({
    id: id("evt"),
    userId: letter.userId,
    caseId: letter.caseId,
    kind: "letter_sent",
    title: "Letter handed to postal adapter",
    detail: `Provider ${result.provider}; ref ${result.providerRef}. Sandbox adapters do not mail physically.`,
  });
}

async function reviewReply(replyId: string) {
  const db = await getDb();
  const rows = await db.select().from(replies).where(eq(replies.id, replyId)).limit(1);
  const reply = rows[0];
  if (!reply) throw new Error("Reply not found");

  const needsHuman =
    (reply.summary ?? "").toLowerCase().includes("lawsuit") ||
    (reply.summary ?? "").toLowerCase().includes("settle");

  await db
    .update(replies)
    .set({
      reviewStatus: needsHuman ? "needs_human" : "ai_reviewed",
      aiNotes: needsHuman
        ? "Potential high-impact language detected. Routed to admin exception queue."
        : "Routine reply language. Customer can review on the case timeline.",
    })
    .where(eq(replies.id, replyId));

  if (needsHuman) {
    await db.insert(exceptions).values({
      id: id("exc"),
      caseId: reply.caseId,
      severity: "high",
      title: "Reply needs human review",
      detail: reply.summary ?? reply.aiNotes ?? "",
    });
    await db
      .update(cases)
      .set({ status: "exception", updatedAt: new Date().toISOString() })
      .where(eq(cases.id, reply.caseId));
  } else {
    await db
      .update(cases)
      .set({ status: "reply_received", updatedAt: new Date().toISOString() })
      .where(eq(cases.id, reply.caseId));
  }
}

async function sendReminder(reminderId: string) {
  const db = await getDb();
  const rows = await db.select().from(reminders).where(eq(reminders.id, reminderId)).limit(1);
  const reminder = rows[0];
  if (!reminder || reminder.status !== "scheduled") return;

  // Email content is resolved by joining users in a higher-level path; keep job resilient.
  await db.update(reminders).set({ status: "sent" }).where(eq(reminders.id, reminderId));
  await db.insert(timelineEvents).values({
    id: id("evt"),
    userId: reminder.userId,
    caseId: reminder.caseId,
    kind: "reminder",
    title: reminder.title,
    detail: "Reminder marked sent by automation worker.",
  });
}

async function tickAutomation() {
  const db = await getDb();
  const openCases = await db
    .select()
    .from(cases)
    .where(eq(cases.status, "awaiting_reply"));

  for (const c of openCases) {
    if (!c.nextActionAt) continue;
    if (new Date(c.nextActionAt).getTime() > Date.now()) continue;
    await db.insert(exceptions).values({
      id: id("exc"),
      caseId: c.id,
      userId: c.userId,
      severity: "low",
      title: "Follow-up window reached",
      detail: `Case ${c.title} is still awaiting reply past the scheduled follow-up.`,
    });
    await db
      .update(cases)
      .set({
        nextActionAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(cases.id, c.id));
  }

  // Keep email import used for lint/tree when future reminder emails land.
  void sendEmail;
}
