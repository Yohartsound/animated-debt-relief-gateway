import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { reminders, timelineEvents } from "@/lib/db/schema";

export default async function TimelinePage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();
  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.userId, user.id))
    .orderBy(desc(timelineEvents.createdAt));
  const reminderRows = await db
    .select()
    .from(reminders)
    .where(eq(reminders.userId, user.id));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Timeline & reminders</h1>
        <p className="mt-2 text-muted">
          A durable activity feed so you can catch up after work without hunting through email.
        </p>
      </div>

      <section>
        <h2 className="mb-3 font-serif text-xl">Reminders</h2>
        <div className="space-y-2">
          {reminderRows.length === 0 && (
            <p className="text-sm text-muted">No reminders scheduled.</p>
          )}
          {reminderRows.map((r) => (
            <div key={r.id} className="panel p-4 text-sm">
              <p className="font-medium">{r.title}</p>
              <p className="text-muted">
                Due {r.dueAt} · {r.status}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Activity</h2>
        <ol className="space-y-3 border-l border-line pl-5">
          {events.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[1.55rem] top-1.5 h-2.5 w-2.5 rounded-full bg-green" />
              <p className="font-medium text-charcoal">{e.title}</p>
              <p className="text-sm text-muted">{e.detail}</p>
              <p className="mt-1 text-xs text-muted">{e.createdAt}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
