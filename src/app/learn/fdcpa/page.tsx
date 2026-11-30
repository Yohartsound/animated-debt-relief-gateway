import Link from "next/link";
import { BrandLink } from "@/components/ui";
import { getCitation } from "@/lib/legal/kb";

export const metadata = {
  title: "FDCPA basics",
  description:
    "Educational overview of the Fair Debt Collection Practices Act. Not legal advice.",
};

export default function FdcpaLearnPage() {
  const cites = ["fdcpa-809-validation", "fdcpa-807-false", "fdcpa-805-communication"].map(
    (id) => getCitation(id)!,
  );
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <BrandLink />
      <h1 className="mt-8 font-serif text-3xl text-charcoal">FDCPA basics</h1>
      <p className="mt-3 text-muted">
        The Fair Debt Collection Practices Act regulates many third-party debt collectors. This page
        is education only — not legal advice and not a guarantee of outcomes.
      </p>
      <div className="mt-8 space-y-6">
        {cites.map((c) => (
          <article key={c.id} className="border-b border-line pb-5">
            <h2 className="font-serif text-xl">{c.shortTitle}</h2>
            <p className="mt-1 text-sm text-green">{c.citation}</p>
            <p className="mt-2 text-sm text-muted">{c.summary}</p>
            <a className="mt-2 inline-block text-sm text-green underline" href={c.officialUrl}>
              Official source
            </a>
          </article>
        ))}
      </div>
      <p className="mt-8 text-sm">
        <Link href="/learn" className="text-green underline">
          All topics
        </Link>{" "}
        ·{" "}
        <Link href="/tools/sol-checker" className="text-green underline">
          Free SOL checker
        </Link>
      </p>
    </main>
  );
}
