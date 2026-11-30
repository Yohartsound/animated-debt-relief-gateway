import { desc } from "drizzle-orm";
import { ExceptionActions } from "@/components/exception-actions";
import { StatusPill } from "@/components/ui";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { exceptions } from "@/lib/db/schema";

export default async function AdminExceptionsPage() {
  await ensureBooted();
  const db = await getDb();
  const rows = await db.select().from(exceptions).orderBy(desc(exceptions.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl">Exception queue</h1>
        <p className="mt-2 text-muted">
          Items that need a human. Resolve when handled; automation will keep feeding the queue.
        </p>
      </div>
      <div className="space-y-3">
        {rows.map((ex) => (
          <div key={ex.id} className="panel p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  [{ex.severity}] {ex.title}
                </p>
                <p className="mt-1 text-sm text-muted">{ex.detail}</p>
                <p className="mt-2 text-xs text-muted">
                  {ex.createdAt}
                  {ex.caseId ? ` · case ${ex.caseId}` : ""}
                </p>
              </div>
              <StatusPill
                tone={
                  ex.status === "resolved" ? "good" : ex.status === "open" ? "warn" : "neutral"
                }
              >
                {ex.status}
              </StatusPill>
            </div>
            {ex.status !== "resolved" && (
              <div className="mt-3">
                <ExceptionActions exceptionId={ex.id} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
