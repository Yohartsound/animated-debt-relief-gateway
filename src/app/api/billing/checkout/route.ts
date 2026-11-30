import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { featureFlags } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";

export async function POST() {
  await ensureBooted();
  try {
    await requireUser();
    const env = getEnv();
    const db = await getDb();
    const flag = await db
      .select()
      .from(featureFlags)
      .where(eq(featureFlags.key, "billing_enabled"))
      .limit(1);

    const enabled = flag[0]?.enabled === 1 && env.BILLING_ENABLED;
    if (!enabled) {
      return NextResponse.json(
        {
          error:
            "Billing is feature-flagged off. Production charging is disabled until the owner enables BILLING_ENABLED and supplies Stripe credentials.",
          billingEnabled: false,
        },
        { status: 403 },
      );
    }

    if (!env.STRIPE_SECRET_KEY || !env.STRIPE_PRICE_ID) {
      return NextResponse.json(
        {
          error: "Stripe credentials missing (launch-blocked).",
          billingEnabled: true,
          providerConnected: false,
        },
        { status: 503 },
      );
    }

    // Placeholder: do not create live Checkout Sessions without explicit owner go-live.
    return NextResponse.json({
      ok: false,
      message:
        "Stripe Checkout wiring is present behind the flag, but this environment refuses to create live sessions until a launch decision is recorded.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
