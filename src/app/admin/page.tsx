import { desc, eq, sql } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { cases, exceptions, jobs, users } from "@/lib/db/schema";
import {
  aiProviderStatus,
  emailProviderStatus,
  postalProviderStatus,
  getEnv,
} from "@/lib/env";

export default async function AdminHomePage() {
  await ensureBooted();
  const db = await getDb();
  const openExceptions = await db
    .select()
    .from(exceptions)
    .where(eq(exceptions.status, "open"))
    .orderBy(desc(exceptions.createdAt))
    .limit(8);
  const customerCount =
    (await db.select({ c: sql<number>`count(*)::int` }).from(users))[0]?.c ?? 0;
  const caseCount =
    (await db.select({ c: sql<number>`count(*)::int` }).from(cases))[0]?.c ?? 0;
  const pendingJobs = await db.select().from(jobs).where(eq(jobs.status, "pending")).limit(20);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Admin overview</h1>
        <p className="mt-2 text-muted">
          Exception-first operations for an owner who works 9–5. Automation handles routine work;
          humans handle the queue.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Customers", customerCount],
          ["Cases", caseCount],
          ["Open exceptions", openExceptions.length],
          ["Pending jobs", pendingJobs.length],
        ].map(([label, value]) => (
          <div key={String(label)} className="panel p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
            <p className="mt-2 font-serif text-3xl text-green">{value}</p>
          </div>
        ))}
      </div>

      <section className="panel p-5 text-sm">
        <h2 className="font-serif text-xl">Provider honesty panel</h2>
        <ul className="mt-3 space-y-1 text-muted">
          <li>AI: {aiProviderStatus()}</li>
          <li>Postal: {postalProviderStatus()}</li>
          <li>Email: {emailProviderStatus()}</li>
          <li>Billing enabled: {String(getEnv().BILLING_ENABLED)}</li>
          <li>Demo mode: {String(getEnv().DEMO_MODE)}</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Latest exceptions</h2>
        <div className="space-y-2">
          {openExceptions.map((ex) => (
            <div key={ex.id} className="panel p-4 text-sm">
              <p className="font-semibold">
                [{ex.severity}] {ex.title}
              </p>
              <p className="text-muted">{ex.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
