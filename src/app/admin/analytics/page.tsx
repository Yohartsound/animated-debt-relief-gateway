import { desc } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { referralEvents } from "@/lib/db/schema";

export default async function AdminAnalyticsPage() {
  await ensureBooted();
  const db = await getDb();
  const rows = await db
    .select()
    .from(referralEvents)
    .orderBy(desc(referralEvents.createdAt))
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Referral & conversion analytics</h1>
        <p className="mt-2 text-muted">
          Safe events only (no account numbers, SSNs, or case narratives). Ad pixels must never
          receive sensitive dispute content.
        </p>
      </div>

      <div className="panel p-4 text-sm text-muted">
        Provider cost panel: OpenAI/Lob/Resend/Stripe usage metering is stubbed until credentials
        and spend approval. Billing remains disabled by default.
      </div>

      <div className="space-y-2">
        {rows.length === 0 && (
          <p className="text-sm text-muted">No referral events recorded yet.</p>
        )}
        {rows.map((r) => (
          <div key={r.id} className="panel p-3 text-sm">
            <p className="font-medium">{r.event}</p>
            <p className="text-muted">
              {r.referralCode ? `code ${r.referralCode}` : "organic"}
              {r.state ? ` · ${r.state}` : ""} · {r.createdAt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
