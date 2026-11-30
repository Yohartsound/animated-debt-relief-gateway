import { NextResponse } from "next/server";
import { ensureBooted } from "@/lib/boot";
import { processDueJobs, enqueueJob } from "@/lib/jobs/queue";

/**
 * Durable job tick endpoint — call from cron, worker, or demo UI.
 * Protected by simple shared secret when JOBS_TICK_SECRET is set.
 */
export async function POST(req: Request) {
  ensureBooted();
  const secret = process.env.JOBS_TICK_SECRET;
  if (secret) {
    const header = req.headers.get("x-jobs-secret");
    if (header !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  await enqueueJob("tick_automation", {});
  const processed = await processDueJobs(25);
  return NextResponse.json({ ok: true, processed });
}
