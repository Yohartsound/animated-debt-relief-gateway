import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";

/** Stripe webhook stub — billing stays disabled; no charge processing. */
export async function POST(req: Request) {
  const env = getEnv();
  if (!env.BILLING_ENABLED) {
    return NextResponse.json(
      { ok: false, reason: "Billing disabled — webhook accepted but not processed" },
      { status: 200 },
    );
  }
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET not configured" }, { status: 503 });
  }
  // Signature verification + event handling launch-blocked until billing review.
  await req.text();
  return NextResponse.json({
    ok: false,
    reason: "Stripe event handling not enabled — launch-blocked",
  });
}
