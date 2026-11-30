import { NextResponse } from "next/server";
import { ensureBooted } from "@/lib/boot";
import { processDueJobs, enqueueJob } from "@/lib/jobs/queue";

/**
 * Durable job tick — Vercel Cron, worker process, or admin UI with secret.
 * Requires CRON_SECRET (or JOBS_TICK_SECRET) except pure local development.
 */
export async function GET(req: Request) {
  return tick(req);
}

export async function POST(req: Request) {
  return tick(req);
}

function authorize(req: Request): boolean {
  const secret = process.env.CRON_SECRET || process.env.JOBS_TICK_SECRET;
  const bearer = req.headers.get("authorization");
  const header = req.headers.get("x-jobs-secret");
  if (secret) {
    return header === secret || bearer === `Bearer ${secret}`;
  }
  // No secret configured: allow only non-production local/dev to keep demos working.
  return process.env.NODE_ENV !== "production";
}

async function tick(req: Request) {
  await ensureBooted();
  if (!authorize(req)) {
    return NextResponse.json(
      { error: "Unauthorized — set CRON_SECRET and send Authorization: Bearer <secret>" },
      { status: 401 },
    );
  }

  await enqueueJob("tick_automation", {});
  const processed = await processDueJobs(25);
  return NextResponse.json({
    ok: true,
    processed,
    database: process.env.DATABASE_URL ? "postgres" : "pglite",
  });
}
