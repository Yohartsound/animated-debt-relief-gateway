import Link from "next/link";
import { BrandLink } from "@/components/ui";
import { LEGAL_KB } from "@/lib/legal/kb";

export const metadata = {
  title: "Learn your rights — AGA Dispute Desk",
  description:
    "Educational overview of FDCPA, FCRA, Regulation F, and related consumer protections. Not legal advice.",
};

export default function LearnPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <BrandLink />
      <h1 className="mt-8 font-serif text-3xl text-charcoal">Know your rights (education)</h1>
      <p className="mt-3 text-muted">
        Plain-language summaries with links to official sources. This is not legal advice and does
        not guarantee outcomes. Always verify current law.
      </p>

      <div className="mt-8 space-y-6">
        {LEGAL_KB.map((c) => (
          <article key={c.id} className="border-b border-line pb-6">
            <h2 className="font-serif text-xl text-charcoal">{c.shortTitle}</h2>
            <p className="mt-1 text-sm text-green">{c.citation}</p>
            <p className="mt-2 text-sm text-muted">{c.summary}</p>
            <a className="mt-2 inline-block text-sm text-green underline" href={c.officialUrl}>
              Official source
            </a>
          </article>
        ))}
      </div>

      <p className="mt-10 text-sm text-muted">
        Related: <Link className="text-green underline" href="/tools/sol-checker">Free SOL checker</Link>{" "}
        · <Link className="text-green underline" href="/signup">Create a free account</Link>
      </p>
    </main>
  );
}
