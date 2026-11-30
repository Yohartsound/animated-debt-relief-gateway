import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { AuthError, requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { exceptions } from "@/lib/db/schema";
import { audit } from "@/lib/audit";

const schema = z.object({
  status: z.enum(["open", "in_progress", "resolved"]),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  await ensureBooted();
  try {
    const admin = await requireUser("admin");
    const { id } = await ctx.params;
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    const db = await getDb();
    await db
      .update(exceptions)
      .set({
        status: body.data.status,
        resolvedAt: body.data.status === "resolved" ? new Date().toISOString() : null,
        assignedAdminId: admin.id,
      })
      .where(eq(exceptions.id, id));
    await audit("exception.update", {
      actorUserId: admin.id,
      entityType: "exception",
      entityId: id,
      meta: { status: body.data.status },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }
}
