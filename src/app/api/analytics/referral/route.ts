import { NextResponse } from "next/server";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { referralEvents } from "@/lib/db/schema";
import { id } from "@/lib/ids";
import { rateLimit } from "@/lib/security/rate-limit";
import { sanitizeConversionEvent } from "@/lib/tenancy";

const schema = z.object({
  event: z.enum([
    "sol_check_completed",
    "signup_started",
    "signup_completed",
    "identity_verified",
    "case_created",
    "letter_approved",
  ]),
  referralCode: z.string().max(64).optional(),
  state: z.string().max(2).optional(),
});

export async function POST(req: Request) {
  await ensureBooted();
  const limited = rateLimit("referral-event", 60, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  const clean = sanitizeConversionEvent(parsed.data);
  const db = await getDb();
  await db.insert(referralEvents).values({
    id: id("ref"),
    event: clean.event,
    referralCode: clean.referralCode ?? null,
    state: clean.state ?? null,
  });
  return NextResponse.json({ ok: true });
}
