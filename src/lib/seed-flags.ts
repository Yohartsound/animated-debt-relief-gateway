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
];

export function ensureSeedFlags() {
  const db = getDb();
  for (const flag of DEFAULTS) {
    const existing = db.select().from(featureFlags).where(eq(featureFlags.key, flag.key)).all();
    if (existing.length) continue;
    const enabled =
      flag.key === "billing_enabled" ? getEnv().BILLING_ENABLED : flag.enabled;
    db.insert(featureFlags)
      .values({
        key: flag.key,
        enabled,
        description: flag.description,
      })
      .run();
  }
}
