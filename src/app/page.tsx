import Link from "next/link";
import { BrandLink } from "@/components/ui";

export default function HomePage() {
  return (
    <main>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <BrandLink />
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/tools/sol-checker" className="text-muted hover:text-charcoal">
            Free SOL check
          </Link>
          <Link href="/learn" className="hidden text-muted hover:text-charcoal sm:inline">
            Learn
          </Link>
          <Link href="/login" className="text-muted hover:text-charcoal">
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Get started free
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid min-h-[78vh] w-full max-w-6xl items-center gap-10 overflow-hidden px-5 pb-16 pt-6 md:grid-cols-[1.05fr_0.95fr] md:px-8">
        <div className="fade-up relative z-10">
          <p className="brand-mark mb-4 text-4xl leading-none text-charcoal md:text-6xl">
            AGA <span className="text-green">Dispute Desk</span>
          </p>
          <h1 className="max-w-xl text-2xl font-semibold leading-snug text-ink md:text-3xl">
            Before You Pay That Old Collection, Know Your Rights.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg">
            Free tools to understand time limits and organize evidenced disputes—with verified
            citations, not generic letter spam. No guarantees of debt removal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tools/sol-checker" className="btn btn-primary">
              Free SOL checker
            </Link>
            <Link href="/signup" className="btn btn-secondary">
              Free account
            </Link>
          </div>
        </div>

        <div className="fade-up-delay relative min-h-[320px] md:min-h-[420px]" aria-hidden>
          <div className="drift absolute inset-0 rounded-[28px] bg-[linear-gradient(145deg,#1f6b4a_0%,#2f8f64_38%,#d8ebe1_100%)] opacity-90" />
          <div className="absolute inset-6 rounded-[22px] border border-white/40 bg-green/20 backdrop-blur-[1px]" />
          <div className="absolute bottom-10 left-10 right-10 rounded-2xl bg-cream/95 p-5 shadow-[var(--shadow)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green">
              Evidence first
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Challenge opportunities are ranked by evidence quality and legal authority—not invented
              success rates.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line/70 bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3 md:px-8">
          {[
            {
              title: "Free SOL checker",
              body: "Litigation SOL vs reporting expiration vs judgments—with uncertainty when facts are missing.",
              href: "/tools/sol-checker",
            },
            {
              title: "Document intelligence",
              body: "Upload notices and report excerpts after verification. Differences are not assumed violations.",
              href: "/signup",
            },
            {
              title: "Case workspace",
              body: "Prioritized next steps, letter approval, timeline, and a human exception queue.",
              href: "/learn",
            },
          ].map((item) => (
            <Link key={item.title} href={item.href} className="block">
              <h2 className="font-serif text-xl text-charcoal">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted md:px-8">
        <p>
          AGA Dispute Desk is software for organizing disputes and educational research. It is not a
          law firm, does not provide legal advice, and does not guarantee debt removal or credit
          changes. Initial consumer tools are free; paid billing stays disabled until review.
        </p>
      </footer>
    </main>
  );
}
