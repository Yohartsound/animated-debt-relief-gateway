import { migrate } from "../src/lib/db/migrate";
import { ensureSeedFlags } from "../src/lib/seed-flags";

migrate();
ensureSeedFlags();
console.log("Migration complete");
