import Link from "next/link";
import type { ReactNode } from "react";

export function BrandLink({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand-mark text-2xl text-charcoal md:text-3xl">
      AGA <span className="text-green">Dispute Desk</span>
    </Link>
  );
}

export function PageShell({
  children,
  nav,
}: {
  children: ReactNode;
  nav?: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <BrandLink />
        <div className="flex items-center gap-3 text-sm text-muted">{nav}</div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 md:px-8">{children}</div>
    </div>
  );
}

export function StatusPill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "bad";
}) {
  const tones = {
    neutral: "bg-cream-deep text-ink",
    good: "bg-green-mist text-green",
    warn: "bg-[#f3e7c2] text-[#6d5714]",
    bad: "bg-[#f3d6d6] text-danger",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel p-8 text-center">
      <h3 className="font-serif text-xl text-charcoal">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p>
    </div>
  );
}
