import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { consents, users } from "@/lib/db/schema";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  await ensureBooted();
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const email = body.data.email.toLowerCase().trim();
  const limited = rateLimit(`login:${email}`, 20, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many login attempts" }, { status: 429 });
  }

  const db = await getDb();
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !(await verifyPassword(body.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
  }

  await createSession(user.id);
  await audit("user.login", { actorUserId: user.id, entityType: "user", entityId: user.id });

  const consent = await db.select().from(consents).where(eq(consents.userId, user.id)).limit(1);
  const next =
    user.role === "admin"
      ? "/admin"
      : consent[0]
        ? "/dashboard"
        : "/onboarding";

  return NextResponse.json({ ok: true, next });
}
