import { NextResponse } from "next/server";
import { ensureBooted } from "@/lib/boot";
import { processDueJobs, enqueueJob } from "@/lib/jobs/queue";

/**
 * Durable job tick — Vercel Cron, worker process, or admin UI.
 * Auth: CRON_SECRET / JOBS_TICK_SECRET via Authorization Bearer or x-jobs-secret.
 * Vercel Cron sends Authorization: Bearer <CRON_SECRET> when configured.
 */
export async function GET(req: Request) {
  return tick(req);
}

export async function POST(req: Request) {
  return tick(req);
}

async function tick(req: Request) {
  await ensureBooted();
  const secret = process.env.CRON_SECRET || process.env.JOBS_TICK_SECRET;
  if (secret) {
    const bearer = req.headers.get("authorization");
    const header = req.headers.get("x-jobs-secret");
    const ok =
      header === secret ||
      bearer === `Bearer ${secret}` ||
      // Local/admin demo without secret configured elsewhere
      process.env.NODE_ENV === "development";
    if (!ok && process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  await enqueueJob("tick_automation", {});
  const processed = await processDueJobs(25);
  return NextResponse.json({ ok: true, processed, database: process.env.DATABASE_URL ? "postgres" : "pglite" });
}
