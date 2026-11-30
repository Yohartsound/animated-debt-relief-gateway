import Link from "next/link";
import { BrandLink } from "@/components/ui";

export default function HomePage() {
  return (
    <main>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <BrandLink />
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/login" className="text-muted hover:text-charcoal">
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid min-h-[78vh] w-full max-w-6xl items-center gap-10 overflow-hidden px-5 pb-16 pt-6 md:grid-cols-[1.05fr_0.95fr] md:px-8">
        <div className="fade-up relative z-10">
          <p className="brand-mark mb-4 text-4xl leading-none text-charcoal md:text-6xl">
            AGA <span className="text-green">Dispute Desk</span>
          </p>
          <h1 className="max-w-xl text-2xl font-semibold leading-snug text-ink md:text-3xl">
            A calm workspace for documented collector and credit disputes.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg">
            Upload evidence, approve letters, track replies, and get clear status updates while
            automation handles the routine follow-ups—never with promises of debt removal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-primary">
              Create your account
            </Link>
            <Link href="/login" className="btn btn-secondary">
              Sign in
            </Link>
          </div>
        </div>

        <div className="fade-up-delay relative min-h-[320px] md:min-h-[420px]" aria-hidden>
          <div className="drift absolute inset-0 rounded-[28px] bg-[linear-gradient(145deg,#1f6b4a_0%,#2f8f64_38%,#d8ebe1_100%)] opacity-90" />
          <div className="absolute inset-6 rounded-[22px] border border-white/40 bg-[url('data:image/svg+xml,%3Csvg width=%2760%27 height=%2760%27 viewBox=%270 0 60 60%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cg fill=%27none%27 fill-rule=%27evenodd%27%3E%3Cg fill=%27%23ffffff%27 fill-opacity=%270.12%27%3E%3Cpath d=%27M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%27/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] bg-green/20 backdrop-blur-[1px]" />
          <div className="absolute bottom-10 left-10 right-10 rounded-2xl bg-cream/95 p-5 shadow-[var(--shadow)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green">
              Built for after-work clarity
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              Dependable reminders, an exception queue for humans, and plain-language updates—so
              progress does not depend on checking email every hour.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line/70 bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-3 md:px-8">
          {[
            {
              title: "Document center",
              body: "Encrypted uploads, classification jobs, and an audit trail for every download.",
            },
            {
              title: "Letter approval",
              body: "Draft validation or CRA dispute letters, approve them, then send via postal sandbox.",
            },
            {
              title: "Exception queue",
              body: "When automation is unsure, cases land with admins—never silently dropped.",
            },
          ].map((item) => (
            <div key={item.title}>
              <h2 className="font-serif text-xl text-charcoal">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted md:px-8">
        <p>
          AGA Dispute Desk is software for organizing disputes. It is not a law firm, does not
          provide legal advice, and does not guarantee debt removal or credit changes.
        </p>
      </footer>
    </main>
  );
}
