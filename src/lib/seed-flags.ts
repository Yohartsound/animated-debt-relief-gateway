import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { featureFlags } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";

const DEFAULTS: { key: string; enabled: boolean; description: string }[] = [
  {
    key: "billing_enabled",
    enabled: false,
    description: "When false, Stripe checkout is disabled and production charging cannot run.",
  },
  {
    key: "postal_live_mail",
    enabled: false,
    description: "When false, only Lob test_ keys or local sandbox may send.",
  },
  {
    key: "ai_assistant",
    enabled: true,
    description: "Customer AI assistant portal.",
  },
  {
    key: "allow_demo_seed",
    enabled: true,
    description: "When false (production), demo seed credentials are refused.",
  },
  {
    key: "require_identity_before_upload",
    enabled: true,
    description: "Require identity attestation + consent before sensitive document uploads.",
  },
];

export async function ensureSeedFlags() {
  const db = await getDb();
  for (const flag of DEFAULTS) {
    const existing = await db
      .select()
      .from(featureFlags)
      .where(eq(featureFlags.key, flag.key))
      .limit(1);
    if (existing.length) continue;
    const enabled =
      flag.key === "billing_enabled" ? getEnv().BILLING_ENABLED : flag.enabled;
    if (flag.key === "allow_demo_seed" && process.env.NODE_ENV === "production") {
      await db.insert(featureFlags).values({
        key: flag.key,
        enabled: 0,
        description: flag.description,
      });
      continue;
    }
    await db.insert(featureFlags).values({
      key: flag.key,
      enabled: enabled ? 1 : 0,
      description: flag.description,
    });
  }
}
