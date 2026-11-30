import { migrate } from "@/lib/db/migrate";
import { ensureSeedFlags } from "@/lib/seed-flags";

let booted = false;

export function ensureBooted() {
  if (booted) return;
  migrate();
  ensureSeedFlags();
  booted = true;
}
