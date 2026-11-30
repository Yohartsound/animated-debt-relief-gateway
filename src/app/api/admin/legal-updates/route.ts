import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { legalUpdateProposals } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const proposeSchema = z.object({
  provisionId: z.string().optional(),
  sourceUrl: z.string().url().optional(),
  proposed: z.record(z.string(), z.unknown()),
});

/** Admin: list / propose legal KB updates — human review gate required. */
export async function GET() {
  await ensureBooted();
  try {
    const user = await requireUser();
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const db = await getDb();
    const rows = await db
      .select()
      .from(legalUpdateProposals)
      .orderBy(desc(legalUpdateProposals.createdAt))
      .limit(50);
    return NextResponse.json({ proposals: rows });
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
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = proposeSchema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid proposal" }, { status: 400 });
    }
    const db = await getDb();
    const proposalId = id("lup");
    await db.insert(legalUpdateProposals).values({
      id: proposalId,
      provisionId: body.data.provisionId ?? null,
      sourceUrl: body.data.sourceUrl ?? null,
      proposedJson: body.data.proposed,
      status: "pending_review",
    });
    return NextResponse.json({
      ok: true,
      proposalId,
      status: "pending_review",
      note: "Customer-facing citations unchanged until human verification.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
