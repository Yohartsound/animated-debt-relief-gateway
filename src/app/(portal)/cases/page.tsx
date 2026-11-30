import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { CaseCreateForm } from "@/components/case-create-form";
import { StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { cases } from "@/lib/db/schema";

export default async function CasesPage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();
  const rows = await db
    .select()
    .from(cases)
    .where(eq(cases.userId, user.id))
    .orderBy(desc(cases.updatedAt));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Cases</h1>
        <p className="mt-2 text-muted">
          Track each collector or bureau dispute with evidence, letters, and replies in one place.
        </p>
      </div>
      <CaseCreateForm />
      <div className="space-y-3">
        {rows.map((c) => (
          <Link key={c.id} href={`/cases/${c.id}`} className="panel block p-4 hover:bg-green-mist/40">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-charcoal">{c.title}</p>
                <p className="text-sm text-muted">
                  {c.disputeType} · {c.counterpartyName}
                </p>
              </div>
              <StatusPill tone={c.status === "exception" ? "bad" : "neutral"}>{c.status}</StatusPill>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
