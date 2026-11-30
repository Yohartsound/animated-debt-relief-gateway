import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { AuthError, destroySession, requireUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { documents, timelineEvents, users } from "@/lib/db/schema";
import { deleteDocument } from "@/lib/storage/documents";
import { id } from "@/lib/ids";

/** Soft-delete account, purge document blobs, retain audit tombstone for compliance window. */
export async function POST() {
  await ensureBooted();
  try {
    const user = await requireUser();
    const db = await getDb();
    const docs = await db.select().from(documents).where(eq(documents.userId, user.id));
    for (const doc of docs) {
      await deleteDocument(doc.storageKey, doc.storageProvider);
      await db.delete(documents).where(eq(documents.id, doc.id));
    }

    const retentionUntil = new Date(Date.now() + 30 * 86400_000).toISOString();
    await db
      .update(users)
      .set({
        deletedAt: new Date().toISOString(),
        retentionUntil,
        email: `deleted+${user.id}@invalid.local`,
        fullName: "Deleted User",
        passwordHash: "!",
        mailingStreet: null,
        mailingCity: null,
        mailingState: null,
        mailingZip: null,
        phone: null,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, user.id));

    await db.insert(timelineEvents).values({
      id: id("evt"),
      userId: user.id,
      kind: "account_deleted",
      title: "Account deletion requested",
      detail: `Document blobs purged. Tombstone retained until ${retentionUntil}.`,
    });
    await audit("account.delete", {
      actorUserId: user.id,
      entityType: "user",
      entityId: user.id,
    });
    await destroySession();
    return NextResponse.json({ ok: true, retentionUntil });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
