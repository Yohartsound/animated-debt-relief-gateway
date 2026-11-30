import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { AuthError, requireUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { identityVerifications, timelineEvents, users } from "@/lib/db/schema";
import { id } from "@/lib/ids";

const schema = z.object({
  legalName: z.string().min(2).max(120),
  dateOfBirthAttested: z.literal(true),
  governmentIdLast4Attested: z.literal(true),
  acknowledgeNotCreditRepairGuarantee: z.literal(true),
});

/**
 * Manual attestation gate (not a paid KYC vendor).
 * Production may later plug Persona/Stripe Identity behind the same table.
 */
export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json(
        { error: "All identity attestations are required" },
        { status: 400 },
      );
    }

    const db = await getDb();
    const verificationId = id("idv");
    await db.insert(identityVerifications).values({
      id: verificationId,
      userId: user.id,
      method: "manual_attestation",
      status: "approved",
      attestationJson: body.data,
      decidedAt: new Date().toISOString(),
    });
    await db
      .update(users)
      .set({
        identityStatus: "verified",
        identityVerifiedAt: new Date().toISOString(),
        fullName: body.data.legalName,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, user.id));
    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      kind: "identity_verified",
      title: "Identity attestation recorded",
      detail:
        "Manual attestation approved for demo/workflow gating. Paid KYC vendors are optional later.",
    });
    await audit("identity.verified", {
      actorUserId: user.id,
      entityType: "identity_verification",
      entityId: verificationId,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
