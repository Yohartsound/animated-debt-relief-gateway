import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { ensureBooted } from "@/lib/boot";
import { sha256 } from "@/lib/crypto";
import { getDb } from "@/lib/db/client";
import { emailTokens, users } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email/send";
import { getEnv } from "@/lib/env";
import { id } from "@/lib/ids";

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  await ensureBooted();
  const body = schema.safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const db = await getDb();
  const email = body.data.email.toLowerCase().trim();
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];

  // Always return ok to avoid account enumeration.
  if (user) {
    const rawToken = randomBytes(24).toString("hex");
    await db.insert(emailTokens).values({
      id: id("tok"),
      userId: user.id,
      purpose: "reset",
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });
    await sendEmail({
      to: email,
      subject: "Reset your AGA Dispute Desk password",
      bodyText: `Reset link (expires in 1 hour):\n${getEnv().APP_URL}/reset-password?token=${rawToken}\n`,
    });
  }

  return NextResponse.json({ ok: true });
}
