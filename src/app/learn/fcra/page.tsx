import Link from "next/link";
import { BrandLink } from "@/components/ui";
import { getCitation } from "@/lib/legal/kb";

export const metadata = {
  title: "FCRA & credit reporting",
  description:
    "Educational overview of FCRA dispute and reporting rules. Not legal advice.",
};

export default function FcraLearnPage() {
  const cites = ["fcra-611-dispute", "fcra-623-furnisher", "fcra-1681c-reporting", "reg-v-overview"].map(
    (id) => getCitation(id)!,
  );
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <BrandLink />
      <h1 className="mt-8 font-serif text-3xl text-charcoal">FCRA & credit reporting</h1>
      <p className="mt-3 text-muted">
        Credit reporting accuracy and dispute rights differ from statutes of limitations for
        lawsuits. Differences across bureaus are not automatically violations.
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
        </Link>
      </p>
    </main>
  );
}
