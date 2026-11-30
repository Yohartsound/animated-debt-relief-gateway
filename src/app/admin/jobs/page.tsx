import { desc } from "drizzle-orm";
import { JobTickButton } from "@/components/job-tick-button";
import { StatusPill } from "@/components/ui";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { jobs } from "@/lib/db/schema";

export default async function AdminJobsPage() {
  await ensureBooted();
  const db = await getDb();
  const rows = await db.select().from(jobs).orderBy(desc(jobs.createdAt)).limit(50);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl">Background jobs</h1>
          <p className="mt-2 text-muted">
            Durable SQLite/Postgres-backed queue. Tick manually here or via cron to `/api/jobs/tick`.
          </p>
        </div>
        <JobTickButton />
      </div>
      <div className="space-y-2">
        {rows.map((job) => (
          <div key={job.id} className="panel p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                {job.type} · attempts {job.attempts}/{job.maxAttempts}
              </p>
              <StatusPill
                tone={
                  job.status === "completed"
                    ? "good"
                    : job.status === "dead" || job.status === "failed"
                      ? "bad"
                      : "warn"
                }
              >
                {job.status}
              </StatusPill>
            </div>
            {job.lastError && <p className="mt-2 text-danger">{job.lastError}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
