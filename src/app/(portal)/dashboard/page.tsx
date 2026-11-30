import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { cases, letters, reminders, timelineEvents } from "@/lib/db/schema";
import {
  aiProviderStatus,
  emailProviderStatus,
  postalProviderStatus,
} from "@/lib/env";

export default async function DashboardPage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();

  const myCases = await db
    .select()
    .from(cases)
    .where(eq(cases.userId, user.id))
    .orderBy(desc(cases.updatedAt))
    .limit(5);
  const pendingLetters = await db
    .select()
    .from(letters)
    .where(eq(letters.userId, user.id))
    .orderBy(desc(letters.createdAt))
    .limit(5);
  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.userId, user.id))
    .orderBy(desc(timelineEvents.createdAt))
    .limit(6);
  const upcoming = await db
    .select()
    .from(reminders)
    .where(eq(reminders.userId, user.id))
    .limit(5);

  const needsApproval = pendingLetters.filter((l) => l.status === "pending_approval");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Hello, {user.fullName.split(" ")[0]}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Here is what needs attention. AGA Dispute Desk organizes your disputes—it does not
          guarantee removals or score changes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Open cases</p>
          <p className="mt-2 font-serif text-3xl text-green">{myCases.length}</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Letters to approve</p>
          <p className="mt-2 font-serif text-3xl text-green">{needsApproval.length}</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Reminders</p>
          <p className="mt-2 font-serif text-3xl text-green">{upcoming.length}</p>
        </div>
      </div>

      <div className="panel p-5 text-sm text-muted">
        <p className="font-semibold text-charcoal">Integration status (honest)</p>
        <ul className="mt-2 space-y-1">
          <li>AI: {aiProviderStatus() === "demo" ? "demo/rules (not provider-connected)" : "OpenAI connected"}</li>
          <li>
            Postal:{" "}
            {postalProviderStatus() === "local-sandbox"
              ? "local sandbox (not Lob-connected)"
              : "Lob test key connected (sandbox, no live mail)"}
          </li>
          <li>
            Email:{" "}
            {emailProviderStatus() === "outbox"
              ? "outbox table / console (not provider-connected)"
              : "Resend connected"}
          </li>
        </ul>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl">Recent cases</h2>
            <Link href="/cases" className="text-sm text-green">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {myCases.length === 0 && (
              <div className="panel p-5 text-sm text-muted">
                No cases yet. <Link className="text-green" href="/cases">Open your first case</Link>.
              </div>
            )}
            {myCases.map((c) => (
              <Link key={c.id} href={`/cases/${c.id}`} className="panel block p-4 hover:bg-green-mist/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-charcoal">{c.title}</p>
                    <p className="text-sm text-muted">{c.counterpartyName}</p>
                  </div>
                  <StatusPill tone={c.status === "exception" ? "bad" : "good"}>{c.status}</StatusPill>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-serif text-xl">Timeline</h2>
          <div className="space-y-3">
            {events.map((e) => (
              <div key={e.id} className="panel p-4">
                <p className="font-medium text-charcoal">{e.title}</p>
                <p className="mt-1 text-sm text-muted">{e.detail}</p>
                <p className="mt-2 text-xs text-muted">{e.createdAt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {needsApproval[0] && (
        <div className="panel border-green/30 p-5">
          <p className="font-semibold text-charcoal">Action needed</p>
          <p className="mt-1 text-sm text-muted">
            “{needsApproval[0].subject}” is waiting for your approval before sandbox delivery.
          </p>
          <Link href="/letters" className="btn btn-primary mt-4">
            Review letters
          </Link>
        </div>
      )}
    </div>
  );
}
