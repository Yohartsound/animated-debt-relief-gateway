"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrandLink } from "@/components/ui";

const disclosures = [
  {
    id: "not_attorney",
    title: "Not a law firm",
    body: "AGA Dispute Desk provides software tools to help you organize disputes. We are not a law firm and do not provide legal advice.",
  },
  {
    id: "no_guarantee",
    title: "No outcome guarantees",
    body: "Results vary. We do not guarantee debt removal, account deletion, or credit score improvement.",
  },
  {
    id: "accuracy",
    title: "Your information must be accurate",
    body: "You agree to upload truthful documents and review letters before approving delivery.",
  },
  {
    id: "communications",
    title: "Transactional communications",
    body: "We may email you about case status, reminders, security, and required notices.",
  },
  {
    id: "records",
    title: "Record retention",
    body: "We retain dispute records and signed consent for compliance and your account history.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const acceptedIds = Object.entries(accepted)
      .filter(([, v]) => v)
      .map(([k]) => k);
    const res = await fetch("/api/onboarding/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        typedName: fd.get("typedName"),
        mailingStreet: fd.get("mailingStreet"),
        mailingCity: fd.get("mailingCity"),
        mailingState: fd.get("mailingState"),
        mailingZip: fd.get("mailingZip"),
        phone: fd.get("phone") || undefined,
        acceptedIds,
      }),
    });
    const json = (await res.json()) as { error?: string; next?: string };
    setPending(false);
    if (!res.ok) {
      setError(json.error ?? "Could not save consent");
      return;
    }
    router.push(json.next ?? "/dashboard");
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <BrandLink href="/dashboard" />
      <form className="panel mt-8 space-y-6 p-6 md:p-8" onSubmit={onSubmit}>
        <div>
          <h1 className="font-serif text-3xl text-charcoal">Consent & mailing profile</h1>
          <p className="mt-2 text-sm text-muted">
            Please read each disclosure. Electronic signature confirms you understand the limits of
            this software.
          </p>
        </div>

        <div className="space-y-4">
          {disclosures.map((d) => (
            <label key={d.id} className="flex gap-3 rounded-xl border border-line bg-cream/40 p-4">
              <input
                type="checkbox"
                className="mt-1"
                checked={!!accepted[d.id]}
                onChange={(e) => setAccepted((s) => ({ ...s, [d.id]: e.target.checked }))}
              />
              <span>
                <span className="block font-semibold text-charcoal">{d.title}</span>
                <span className="mt-1 block text-sm text-muted">{d.body}</span>
              </span>
            </label>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="field md:col-span-2">
            <span>Typed legal name (signature)</span>
            <input name="typedName" required />
          </label>
          <label className="field md:col-span-2">
            <span>Mailing street</span>
            <input name="mailingStreet" required />
          </label>
          <label className="field">
            <span>City</span>
            <input name="mailingCity" required />
          </label>
          <label className="field">
            <span>State</span>
            <input name="mailingState" required maxLength={2} placeholder="CA" />
          </label>
          <label className="field">
            <span>ZIP</span>
            <input name="mailingZip" required />
          </label>
          <label className="field">
            <span>Phone (optional)</span>
            <input name="phone" />
          </label>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="btn btn-primary" disabled={pending} type="submit">
          {pending ? "Saving…" : "Sign & continue"}
        </button>
      </form>
    </div>
  );
}
