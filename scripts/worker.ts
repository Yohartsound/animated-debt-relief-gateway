import { ensureBooted } from "../src/lib/boot";
import { enqueueJob, processDueJobs } from "../src/lib/jobs/queue";

ensureBooted();

const intervalMs = Number(process.env.WORKER_INTERVAL_MS ?? 5000);

async function tick() {
  await enqueueJob("tick_automation", {});
  const n = await processDueJobs(25);
  if (n > 0) console.log(`[worker] processed ${n} jobs`);
}

console.log(`[worker] starting interval=${intervalMs}ms`);
void tick();
setInterval(() => {
  void tick();
}, intervalMs);
