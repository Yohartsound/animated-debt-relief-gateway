import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { documents } from "@/lib/db/schema";
import { readDocument } from "@/lib/storage/documents";
import { audit } from "@/lib/audit";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const db = await getDb();
    const all = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
    const doc = all[0];
    if (!doc || (user.role !== "admin" && doc.userId !== user.id)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const bytes = await readDocument(doc.storageKey, doc.storageProvider);
    await audit("document.download", {
      actorUserId: user.id,
      entityType: "document",
      entityId: doc.id,
    });
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `attachment; filename="${doc.originalName.replace(/"/g, "")}"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
