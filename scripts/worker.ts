import { ensureBooted } from "../src/lib/boot";
import { enqueueJob, processDueJobs } from "../src/lib/jobs/queue";

async function main() {
  await ensureBooted();
  const intervalMs = Number(process.env.WORKER_INTERVAL_MS ?? 5000);

  async function tick() {
    await enqueueJob("tick_automation", {});
    const n = await processDueJobs(25);
    if (n > 0) console.log(`[worker] processed ${n} jobs`);
  }

  console.log(`[worker] starting interval=${intervalMs}ms`);
  await tick();
  setInterval(() => {
    void tick();
  }, intervalMs);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
