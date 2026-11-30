import { LEGAL_KB, LEGAL_KB_META } from "@/lib/legal/kb";
import { StatusPill } from "@/components/ui";

export default function AdminLegalKbPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">Legal knowledge base</h1>
        <p className="mt-2 text-muted">
          Version {LEGAL_KB_META.version}. Scheduled review: {LEGAL_KB_META.nextScheduledReview}.
          Human review gate required before changing customer-facing citations.
        </p>
        <div className="mt-3">
          <StatusPill tone={LEGAL_KB_META.lastHumanReview ? "good" : "warn"}>
            {LEGAL_KB_META.lastHumanReview
              ? `Reviewed ${LEGAL_KB_META.lastHumanReview}`
              : "Awaiting counsel human review"}
          </StatusPill>
        </div>
      </div>

      <div className="space-y-4">
        {LEGAL_KB.map((c) => (
          <article key={c.id} className="panel p-4 text-sm">
            <p className="font-semibold text-charcoal">
              {c.shortTitle} <span className="text-muted">({c.id})</span>
            </p>
            <p className="mt-1 text-green">{c.citation}</p>
            <p className="mt-2 text-muted">{c.summary}</p>
            <a className="mt-2 inline-block text-green underline" href={c.officialUrl}>
              Source
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
