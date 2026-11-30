import { and, asc, eq, lte, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { jobs } from "@/lib/db/schema";
import { id } from "@/lib/ids";
import { handleJob } from "./handlers";

export async function enqueueJob(
  type: string,
  payload: Record<string, unknown>,
  opts?: { runAfter?: Date; maxAttempts?: number },
): Promise<string> {
  const jobId = id("job");
  const db = await getDb();
  await db.insert(jobs).values({
    id: jobId,
    type,
    payload,
    runAfter: (opts?.runAfter ?? new Date()).toISOString(),
    maxAttempts: opts?.maxAttempts ?? 5,
  });
  return jobId;
}

export async function processDueJobs(limit = 10): Promise<number> {
  const db = await getDb();
  const now = new Date().toISOString();
  const due = await db
    .select()
    .from(jobs)
    .where(
      and(
        or(eq(jobs.status, "pending"), eq(jobs.status, "failed")),
        lte(jobs.runAfter, now),
        sql`${jobs.attempts} < ${jobs.maxAttempts}`,
      ),
    )
    .orderBy(asc(jobs.runAfter))
    .limit(limit);

  let processed = 0;
  for (const job of due) {
    await db
      .update(jobs)
      .set({
        status: "running",
        attempts: job.attempts + 1,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(jobs.id, job.id));

    try {
      await handleJob(job.type, job.payload);
      await db
        .update(jobs)
        .set({ status: "completed", updatedAt: new Date().toISOString(), lastError: null })
        .where(eq(jobs.id, job.id));
      processed += 1;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const dead = job.attempts + 1 >= job.maxAttempts;
      const retryAt = new Date(Date.now() + Math.min(60_000 * 2 ** job.attempts, 3600_000));
      await db
        .update(jobs)
        .set({
          status: dead ? "dead" : "failed",
          lastError: message.slice(0, 1000),
          runAfter: retryAt.toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(jobs.id, job.id));
    }
  }
  return processed;
}
