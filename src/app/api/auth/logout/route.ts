import { NextResponse } from "next/server";
import { destroySession, getCurrentUser } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { ensureBooted } from "@/lib/boot";

export async function POST() {
  await ensureBooted();
  const user = await getCurrentUser();
  await destroySession();
  if (user) {
    await audit("user.logout", { actorUserId: user.id, entityType: "user", entityId: user.id });
  }
  return NextResponse.json({ ok: true });
}
