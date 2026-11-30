import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { emailTokens, users } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/send";
import { getEnv } from "@/lib/env";
import { id } from "@/lib/ids";
import { sha256 } from "@/lib/crypto";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/security/rate-limit";
import { randomBytes } from "node:crypto";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(10).max(200),
  fullName: z.string().min(2).max(120),
});

export async function POST(req: Request) {
  await ensureBooted();
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid signup data" }, { status: 400 });
  }

  const email = body.data.email.toLowerCase().trim();
  const limited = rateLimit(`signup:${email}`, 10, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many signup attempts" }, { status: 429 });
  }

  const db = await getDb();
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing[0]) {
    return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
  }

  const userId = id("usr");
  await db.insert(users).values({
    id: userId,
    email,
    fullName: body.data.fullName.trim(),
    passwordHash: await hashPassword(body.data.password),
    role: "customer",
  });

  const rawToken = randomBytes(24).toString("hex");
  const expires = new Date(Date.now() + 2 * 86400_000).toISOString();
  await db.insert(emailTokens).values({
    id: id("tok"),
    userId,
    purpose: "verify",
    tokenHash: sha256(rawToken),
    expiresAt: expires,
  });

  const verifyUrl = `${getEnv().APP_URL}/verify-email?token=${rawToken}`;
  await sendEmail({
    to: email,
    subject: "Verify your AGA Dispute Desk email",
    bodyText: `Hi ${body.data.fullName},\n\nConfirm your email: ${verifyUrl}\n\nIf you did not create this account, ignore this message.`,
  });

  await createSession(userId);
  await audit("user.signup", { actorUserId: userId, entityType: "user", entityId: userId });

  return NextResponse.json({ ok: true, next: "/onboarding" });
}
