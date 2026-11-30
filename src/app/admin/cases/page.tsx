import Link from "next/link";
import { desc } from "drizzle-orm";
import { StatusPill } from "@/components/ui";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { cases, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export default async function AdminCasesPage() {
  await ensureBooted();
  const db = await getDb();
  const rows = await db
    .select({
      case: cases,
      customerName: users.fullName,
      customerEmail: users.email,
    })
    .from(cases)
    .innerJoin(users, eq(cases.userId, users.id))
    .orderBy(desc(cases.updatedAt));

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl">All cases</h1>
      <div className="space-y-2">
        {rows.map(({ case: c, customerName, customerEmail }) => (
          <div key={c.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{c.title}</p>
              <p className="text-sm text-muted">
                {customerName} · {customerEmail} · {c.counterpartyName}
              </p>
            </div>
            <StatusPill tone={c.status === "exception" ? "bad" : "neutral"}>{c.status}</StatusPill>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">
        Customer-facing detail remains in the customer portal. Admins use exceptions for intervention.
        <Link className="text-green" href="/admin/exceptions">
          {" "}
          Open queue
        </Link>
        .
      </p>
    </div>
  );
}
