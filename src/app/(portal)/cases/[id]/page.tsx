import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { CaseActions } from "@/components/case-actions";
import { StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import {
  caseEvidence,
  cases,
  documents,
  letters,
  replies,
  timelineEvents,
} from "@/lib/db/schema";

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const db = await getDb();
  const rows = await db.select().from(cases).where(eq(cases.id, id)).limit(1);
  const c = rows[0];
  if (!c || c.userId !== user.id) notFound();

  const docs = await db.select().from(documents).where(eq(documents.userId, user.id));
  const evidence = await db
    .select({
      id: caseEvidence.id,
      note: caseEvidence.note,
      name: documents.originalName,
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

  return (
    <div className="space-y-8">
      <div>
        <Link href="/cases" className="text-sm text-green">
          ← Cases
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl text-charcoal">{c.title}</h1>
            <p className="mt-2 text-muted">
              {c.counterpartyName}
              {c.accountReference ? ` · ${c.accountReference}` : ""}
              {c.amountCents != null ? ` · $${(c.amountCents / 100).toFixed(2)}` : ""}
            </p>
          </div>
          <StatusPill tone={c.status === "exception" ? "bad" : "good"}>{c.status}</StatusPill>
        </div>
        {c.summary && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink">{c.summary}</p>}
      </div>

      <CaseActions caseId={c.id} documents={docs.map((d) => ({ id: d.id, name: d.originalName }))} />

      {Array.isArray((c.strategyJson as { prioritization?: unknown } | null)?.prioritization) && (
        <section>
          <h2 className="mb-3 font-serif text-xl">Prioritized challenge opportunities</h2>
          <p className="mb-3 text-sm text-muted">
            Confidence reflects evidence quality, not predicted success. No outcome guarantees.
          </p>
          <div className="space-y-3">
            {(
              (c.strategyJson as { prioritization: Array<Record<string, unknown>> }).prioritization
            ).map((item, idx) => (
              <div key={idx} className="panel p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill tone="neutral">{String(item.category)}</StatusPill>
                  <StatusPill tone="good">confidence: {String(item.confidence)}</StatusPill>
                </div>
                <p className="mt-2 font-medium">{String(item.title)}</p>
                <p className="mt-1 text-muted">{String(item.recommendedAction)}</p>
                {Array.isArray(item.risks) && (item.risks as string[]).length > 0 && (
                  <p className="mt-2 text-xs text-danger">
                    Risks: {(item.risks as string[]).join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="mb-3 font-serif text-xl">Evidence</h2>
          <div className="space-y-2">
            {evidence.length === 0 && <p className="text-sm text-muted">No evidence linked yet.</p>}
            {evidence.map((e) => (
              <div key={e.id} className="panel p-3 text-sm">
                <p className="font-medium">{e.name}</p>
                {e.note && <p className="text-muted">{e.note}</p>}
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-3 font-serif text-xl">Letters</h2>
          <div className="space-y-2">
            {letterRows.map((l) => (
              <div key={l.id} className="panel p-3 text-sm">
                <p className="font-medium">{l.subject}</p>
                <p className="text-muted">
                  {l.status}
                  {l.provider ? ` · ${l.provider}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Replies</h2>
        <div className="space-y-2">
          {replyRows.length === 0 && <p className="text-sm text-muted">No replies recorded.</p>}
          {replyRows.map((r) => (
            <div key={r.id} className="panel p-4 text-sm">
              <StatusPill tone={r.reviewStatus === "needs_human" ? "bad" : "neutral"}>
                {r.reviewStatus}
              </StatusPill>
              <p className="mt-2">{r.summary}</p>
              {r.aiNotes && <p className="mt-2 text-muted">{r.aiNotes}</p>}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Case timeline</h2>
        <div className="space-y-2">
          {events.map((e) => (
            <div key={e.id} className="panel p-3 text-sm">
              <p className="font-medium">{e.title}</p>
              <p className="text-muted">{e.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
