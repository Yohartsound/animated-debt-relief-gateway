import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { analyzeDispute } from "@/lib/ai/dispute-intelligence";
import { prioritizeDispute } from "@/lib/ai/prioritization";
import {
  detectDisputeOpportunities,
  extractEvidenceFromDocuments,
} from "@/lib/ai/evidence";
import { audit } from "@/lib/audit";
import { AuthError, requireUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import {
  cases,
  disputeAnalyses,
  documents,
  exceptions,
  timelineEvents,
} from "@/lib/db/schema";
import { id } from "@/lib/ids";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const limited = rateLimit(`analyze-case:${user.id}`, 30, 60_000);
    if (!limited.ok) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }
    const { id: caseId } = await ctx.params;
    const db = await getDb();
    const rows = await db.select().from(cases).where(eq(cases.id, caseId)).limit(1);
    const c = rows[0];
    if (!c || (user.role !== "admin" && c.userId !== user.id)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const docs = await db.select().from(documents).where(eq(documents.caseId, caseId));
    const hasCollectionNotice = docs.some((d) =>
      (d.classification || "").includes("collection"),
    );
    const hasCreditReport = docs.some((d) => (d.classification || "").includes("credit"));

    const analysis = await analyzeDispute({
      disputeType: c.disputeType,
      counterpartyName: c.counterpartyName,
      accountReference: c.accountReference,
      amountCents: c.amountCents,
      summary: c.summary,
      documentExtractions: docs
        .map((d) => d.extractionJson)
        .filter(Boolean) as Record<string, unknown>[],
    });

    const prioritization = prioritizeDispute({
      disputeType: c.disputeType,
      hasAccountRef: Boolean(c.accountReference),
      hasCollectionNotice,
      hasCreditReport,
      amountCents: c.amountCents,
      summary: c.summary,
      solStatus:
        typeof (c.strategyJson as { solStatus?: string } | null)?.solStatus === "string"
          ? (c.strategyJson as { solStatus?: string }).solStatus
          : null,
    });

    const extractions = await extractEvidenceFromDocuments(
      docs.map((d) => ({
        id: d.id,
        name: d.originalName,
        text: JSON.stringify(d.extractionJson ?? {}),
      })),
      user.id,
    );
    const opportunities = detectDisputeOpportunities({
      disputeType: c.disputeType,
      hasAccountRef: Boolean(c.accountReference),
      extractions,
      summary: c.summary,
      solStatus:
        typeof (c.strategyJson as { solStatus?: string } | null)?.solStatus === "string"
          ? (c.strategyJson as { solStatus?: string }).solStatus
          : null,
    });

    const combined = { ...analysis, prioritization, opportunities, evidence: extractions };
    const analysisId = id("anl");
    await db.insert(disputeAnalyses).values({
      id: analysisId,
      caseId,
      userId: c.userId,
      provider: analysis.provider,
      findingsJson: combined as unknown as Record<string, unknown>,
      citationIds: analysis.citationIds,
      riskLevel: analysis.riskLevel,
      needsHumanReview: analysis.needsHumanReview ? 1 : 0,
    });

    await db
      .update(cases)
      .set({
        strategyJson: {
          recommendedLetter: analysis.recommendedLetter,
          strategySummary: analysis.strategySummary,
          citationIds: analysis.citationIds,
          prioritization,
          opportunities,
        },
        updatedAt: new Date().toISOString(),
        status: analysis.needsHumanReview ? "exception" : c.status,
      })
      .where(eq(cases.id, caseId));

    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: c.userId,
      caseId,
      kind: "dispute_analysis",
      title: "Dispute intelligence completed",
      detail: `${analysis.provider} · risk ${analysis.riskLevel} · ${prioritization.length} priority items · citations ${analysis.citationIds.join(", ") || "none"}`,
    });

    if (analysis.needsHumanReview) {
      await db.insert(exceptions).values({
        id: id("exc"),
        caseId,
        userId: c.userId,
        severity: "high",
        title: "AI flagged high-risk dispute for human review",
        detail: analysis.strategySummary,
      });
    }

    await audit("case.analyze", {
      actorUserId: user.id,
      entityType: "case",
      entityId: caseId,
      meta: { analysisId, provider: analysis.provider, priorityCount: prioritization.length },
    });

    return NextResponse.json({ ok: true, analysis: combined });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
