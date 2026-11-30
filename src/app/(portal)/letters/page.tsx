import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { LetterApproveButton } from "@/components/letter-approve-button";
import { StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth/session";
import { ensureBooted } from "@/lib/boot";
import { getDb } from "@/lib/db/client";
import { letters } from "@/lib/db/schema";

export default async function LettersPage() {
  await ensureBooted();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = await getDb();
  const rows = await db
    .select()
    .from(letters)
    .where(eq(letters.userId, user.id))
    .orderBy(desc(letters.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Letters</h1>
        <p className="mt-2 text-muted">
          Approve each letter before it enters the postal sandbox. Live mailing is launch-blocked.
        </p>
      </div>
      <div className="space-y-4">
        {rows.length === 0 && (
          <div className="panel p-6 text-sm text-muted">
            No letters yet. Draft one from a case page.
          </div>
        )}
        {rows.map((letter) => (
          <article key={letter.id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-charcoal">{letter.subject}</h2>
                <p className="text-sm text-muted">
                  To {letter.toName}, {letter.toCity} {letter.toState}
                </p>
              </div>
              <StatusPill
                tone={
                  letter.status === "sent"
                    ? "good"
                    : letter.status === "failed"
                      ? "bad"
                      : "warn"
                }
              >
                {letter.status}
              </StatusPill>
            </div>
            <div
              className="prose prose-sm mt-4 max-w-none rounded-xl bg-cream/50 p-4 text-sm"
              dangerouslySetInnerHTML={{ __html: letter.bodyHtml }}
            />
            {(letter.status === "pending_approval" || letter.status === "draft") && (
              <div className="mt-4">
                <LetterApproveButton letterId={letter.id} />
              </div>
            )}
            {letter.provider && (
              <p className="mt-3 text-xs text-muted">
                Provider {letter.provider}
                {letter.providerRef ? ` · ${letter.providerRef}` : ""}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
