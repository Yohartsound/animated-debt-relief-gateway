"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CaseCreateForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const amount = String(fd.get("amount") || "").trim();
    const res = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: fd.get("title"),
        disputeType: fd.get("disputeType"),
        counterpartyName: fd.get("counterpartyName"),
        accountReference: fd.get("accountReference") || undefined,
        amountCents: amount ? Math.round(Number(amount) * 100) : undefined,
        summary: fd.get("summary") || undefined,
      }),
    });
    const json = (await res.json()) as { error?: string; caseId?: string };
    setPending(false);
    if (!res.ok) {
      setError(json.error ?? "Could not create case");
      return;
    }
    router.push(`/cases/${json.caseId}`);
    router.refresh();
  }

  return (
    <form className="panel grid gap-4 p-5 md:grid-cols-2" onSubmit={onSubmit}>
      <label className="field md:col-span-2">
        <span>Case title</span>
        <input name="title" required placeholder="Medical collection dispute" />
      </label>
      <label className="field">
        <span>Dispute type</span>
        <select name="disputeType" defaultValue="collector">
          <option value="collector">Collector</option>
          <option value="cra">Credit reporting agency</option>
          <option value="furnisher">Furnisher</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label className="field">
        <span>Counterparty</span>
        <input name="counterpartyName" required placeholder="Acme Recovery LLC" />
      </label>
      <label className="field">
        <span>Account reference</span>
        <input name="accountReference" placeholder="Optional" />
      </label>
      <label className="field">
        <span>Claimed amount (USD)</span>
        <input name="amount" type="number" step="0.01" min="0" />
      </label>
      <label className="field md:col-span-2">
        <span>Summary</span>
        <textarea name="summary" rows={3} />
      </label>
      {error && <p className="text-sm text-danger md:col-span-2">{error}</p>}
      <button className="btn btn-primary md:col-span-2" disabled={pending} type="submit">
        {pending ? "Creating…" : "Open case"}
      </button>
    </form>
  );
}
