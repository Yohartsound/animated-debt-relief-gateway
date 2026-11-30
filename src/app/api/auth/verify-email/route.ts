import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { sha256 } from "@/lib/crypto";
import { getDb } from "@/lib/db/client";
import { emailTokens, users } from "@/lib/db/schema";
import { audit } from "@/lib/audit";

const schema = z.object({ token: z.string().min(10) });

export async function POST(req: Request) {
  await ensureBooted();
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(emailTokens)
    .where(
      and(
        eq(emailTokens.tokenHash, sha256(body.data.token)),
        eq(emailTokens.purpose, "verify"),
        isNull(emailTokens.usedAt),
      ),
    )
    .limit(1);
  const token = rows[0];
  if (!token || new Date(token.expiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: "Token expired or invalid" }, { status: 400 });
  }

  await db
    .update(users)
    .set({ emailVerifiedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    .where(eq(users.id, token.userId));
  await db
    .update(emailTokens)
    .set({ usedAt: new Date().toISOString() })
    .where(eq(emailTokens.id, token.id));
  await audit("user.email_verified", {
    actorUserId: token.userId,
    entityType: "user",
    entityId: token.userId,
  });

  return NextResponse.json({ ok: true });
}
