import { getDb } from "@/lib/db/client";
import { auditLog } from "@/lib/db/schema";
import { id } from "@/lib/ids";

export async function audit(
  action: string,
  opts?: {
    actorUserId?: string | null;
    entityType?: string;
    entityId?: string;
    meta?: Record<string, unknown>;
  },
) {
  const db = await getDb();
  await db.insert(auditLog).values({
    id: id("aud"),
    actorUserId: opts?.actorUserId ?? null,
    action,
    entityType: opts?.entityType,
    entityId: opts?.entityId,
    meta: opts?.meta,
  });
}
