import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { CONSENT_DISCLOSURES, CONSENT_VERSION } from "@/lib/consent";
import { getDb } from "@/lib/db/client";
import { consents, timelineEvents, users } from "@/lib/db/schema";
import { id } from "@/lib/ids";
import { audit } from "@/lib/audit";
import { eq } from "drizzle-orm";

const schema = z.object({
  typedName: z.string().min(2).max(120),
  signatureDataUrl: z.string().optional(),
  acceptedIds: z.array(z.string()).min(CONSENT_DISCLOSURES.length),
  mailingStreet: z.string().min(3),
  mailingCity: z.string().min(2),
  mailingState: z.string().length(2),
  mailingZip: z.string().min(5).max(10),
  phone: z.string().optional(),
});

export async function POST(req: Request) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Please complete all consent fields" }, { status: 400 });
    }
    const required = new Set(CONSENT_DISCLOSURES.map((d) => d.id));
    if (![...required].every((id) => body.data.acceptedIds.includes(id))) {
      return NextResponse.json({ error: "All disclosures must be accepted" }, { status: 400 });
    }

    const db = await getDb();
    await db.insert(consents).values({
      id: id("cns"),
      userId: user.id,
      version: CONSENT_VERSION,
      typedName: body.data.typedName,
      signatureDataUrl: body.data.signatureDataUrl,
      acceptedDisclosures: body.data.acceptedIds,
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    await db
      .update(users)
      .set({
        mailingStreet: body.data.mailingStreet,
        mailingCity: body.data.mailingCity,
        mailingState: body.data.mailingState.toUpperCase(),
        mailingZip: body.data.mailingZip,
        phone: body.data.phone,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, user.id));

    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      kind: "consent_signed",
      title: "Consent & mailing profile completed",
      detail: `Consent packet ${CONSENT_VERSION} signed as ${body.data.typedName}.`,
    });
    await audit("consent.signed", {
      actorUserId: user.id,
      entityType: "user",
      entityId: user.id,
      meta: { version: CONSENT_VERSION },
    });

    return NextResponse.json({ ok: true, next: "/dashboard" });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
