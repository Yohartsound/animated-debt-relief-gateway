import { desc } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { auditLog, emailOutbox } from "@/lib/db/schema";

export default async function AdminAuditPage() {
  await ensureBooted();
  const db = await getDb();
  const logs = await db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(80);
  const emails = await db
    .select()
    .from(emailOutbox)
    .orderBy(desc(emailOutbox.createdAt))
    .limit(30);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl">Audit & email outbox</h1>
        <p className="mt-2 text-muted">
          Security-relevant actions and demo email captures (when Resend is not connected).
        </p>
      </div>
      <section>
        <h2 className="mb-3 font-serif text-xl">Audit log</h2>
        <div className="space-y-2">
          {logs.map((row) => (
            <div key={row.id} className="panel p-3 text-sm">
              <p className="font-medium">{row.action}</p>
              <p className="text-muted">
                {row.entityType} {row.entityId} · actor {row.actorUserId ?? "system"} ·{" "}
                {row.createdAt}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-serif text-xl">Email outbox</h2>
        <div className="space-y-2">
          {emails.map((e) => (
            <div key={e.id} className="panel p-3 text-sm">
              <p className="font-medium">
                {e.subject} → {e.toAddress}
              </p>
              <p className="text-muted">
                {e.provider} · {e.status}
              </p>
              <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-muted">
                {e.bodyText}
              </pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
