import { eq } from "drizzle-orm";
import { ensureBooted } from "@/lib/boot";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { redirect } from "next/navigation";
import { StatusPill } from "@/components/ui";

export default async function AdminSecurityPage() {
  await ensureBooted();
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  const db = await getDb();
  const row = (await db.select().from(users).where(eq(users.id, me.id)).limit(1))[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Admin security</h1>
        <p className="mt-2 text-muted">
          MFA enrollment is scaffolded. Production TOTP enforcement is launch-blocked until owner
          enables it and counsel/security review completes.
        </p>
      </div>

      <div className="panel space-y-3 p-5 text-sm">
        <p>
          MFA status:{" "}
          <StatusPill tone={row?.mfaEnabled === 1 ? "good" : "warn"}>
            {row?.mfaEnabled === 1 ? "enabled" : "not enrolled (stub)"}
          </StatusPill>
        </p>
        <p className="text-muted">
          Sessions use HTTP-only cookies. Rate limits apply to auth and free tools. Document
          downloads are audited. Live mail and billing stay disabled without flags + credentials.
        </p>
      </div>
    </div>
  );
}
