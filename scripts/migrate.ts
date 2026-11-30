import { migrate } from "../src/lib/db/migrate";
import { ensureSeedFlags } from "../src/lib/seed-flags";

async function main() {
  await migrate();
  await ensureSeedFlags();
  console.log("Migration complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
