import { ensureBooted } from "../src/lib/boot";
import { enqueueJob, processDueJobs } from "../src/lib/jobs/queue";

async function main() {
  await ensureBooted();
  await enqueueJob("tick_automation", {});
  const processed = await processDueJobs(50);
  console.log(JSON.stringify({ ok: true, processed }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
