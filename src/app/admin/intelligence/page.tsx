import Link from "next/link";
import { CORPUS_VERSION, LEGAL_CORPUS, searchCorpus } from "@/lib/legal/corpus";
import { listSolStates } from "@/lib/legal/sol-rules";
import { SYNTHETIC_CREDITOR_DIRECTORY } from "@/lib/creditors/directory";
import { LEGAL_KB_META } from "@/lib/legal/kb";
import { StatusPill } from "@/components/ui";
import { aiProviderStatus, getEnv } from "@/lib/env";

export default function AdminIntelligencePage() {
  const sample = searchCorpus("validation").slice(0, 6);
  const states = listSolStates();
  const env = getEnv();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-charcoal">AGA Legal Intelligence</h1>
        <p className="mt-2 text-muted">
          Versioned corpus, 50-state+DC SOL education engine, and entity directory. Human review gate
          required before treating citations as counsel-approved.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Corpus provisions", LEGAL_CORPUS.length],
          ["SOL jurisdictions", states.length],
          ["Directory entities", SYNTHETIC_CREDITOR_DIRECTORY.length],
          ["AI mode", aiProviderStatus()],
        ].map(([label, value]) => (
          <div key={String(label)} className="panel p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
            <p className="mt-2 font-serif text-2xl text-green">{value}</p>
          </div>
        ))}
      </div>

      <section className="panel space-y-3 p-5 text-sm">
        <h2 className="font-serif text-xl">Review gate</h2>
        <p>
          Corpus <code>{CORPUS_VERSION}</code> ·{" "}
          <StatusPill tone={LEGAL_KB_META.lastHumanReview ? "good" : "warn"}>
            {LEGAL_KB_META.lastHumanReview
              ? `Reviewed ${LEGAL_KB_META.lastHumanReview}`
              : "Awaiting human verification"}
          </StatusPill>
        </p>
        <p className="text-muted">{LEGAL_KB_META.note}</p>
        <p className="text-muted">
          Model routing: fast={env.OPENAI_MODEL_FAST}, default={env.OPENAI_MODEL}, reasoning=
          {env.OPENAI_MODEL_REASONING}. Daily budgets: {env.OPENAI_DAILY_TOKEN_BUDGET} tokens /{" "}
          {env.OPENAI_DAILY_SPEND_CENTS}¢.
        </p>
        <Link className="text-green underline" href="/admin/usage">
          Open usage dashboard
        </Link>
        {" · "}
        <Link className="text-green underline" href="/admin/legal-kb">
          Legal KB list
        </Link>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Sample searchable provisions</h2>
        <div className="space-y-2">
          {sample.map((p) => (
            <article key={p.id} className="panel p-4 text-sm">
              <p className="font-semibold">
                {p.shortTitle} <span className="text-muted">({p.id})</span>
              </p>
              <p className="text-green">{p.citation}</p>
              <p className="mt-1 text-muted">{p.summary}</p>
              <p className="mt-1 text-xs text-muted">
                {p.verificationStatus} · retrieved {p.retrievalDate}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl">Synthetic entity directory (demo)</h2>
        <p className="mb-3 text-sm text-muted">
          Never treat synthetic entries as verified production data. Unknown entities open a research
          workflow.
        </p>
        <div className="space-y-2">
          {SYNTHETIC_CREDITOR_DIRECTORY.map((e) => (
            <div key={e.id} className="panel p-3 text-sm">
              <p className="font-medium">
                {e.legalName} · {e.entityType}
              </p>
              <p className="text-muted">{e.verificationStatus}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
