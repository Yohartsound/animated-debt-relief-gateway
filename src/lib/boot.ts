import { migrate } from "@/lib/db/migrate";
import { ensureSeedFlags } from "@/lib/seed-flags";

let booted: Promise<void> | null = null;

export async function ensureBooted() {
  if (!booted) {
    booted = (async () => {
      await migrate();
      await ensureSeedFlags();
    })().catch((err) => {
      booted = null;
      throw err;
    });
  }
  await booted;
}
