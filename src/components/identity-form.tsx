"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function IdentityForm() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/identity/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        legalName: fd.get("legalName"),
        dateOfBirthAttested: fd.get("dob") === "on",
        governmentIdLast4Attested: fd.get("id4") === "on",
        acknowledgeNotCreditRepairGuarantee: fd.get("ack") === "on",
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErr(json.error ?? "Could not verify");
      return;
    }
    setMsg("Identity attestation saved. Sensitive uploads are unlocked.");
    router.refresh();
  }

  return (
    <form className="panel space-y-3 p-5" onSubmit={onSubmit}>
      <h2 className="font-serif text-xl">Identity verification</h2>
      <p className="text-sm text-muted">
        Manual attestation gate before credit reports and collection notices. Paid KYC vendors can
        replace this later without changing case workflows.
      </p>
      <label className="field">
        <span>Legal name</span>
        <input name="legalName" required />
      </label>
      <label className="flex gap-2 text-sm">
        <input name="dob" type="checkbox" required /> I attest my date of birth is accurate for
        matching disputes.
      </label>
      <label className="flex gap-2 text-sm">
        <input name="id4" type="checkbox" required /> I attest I control a government ID whose last
        four digits I can produce on request.
      </label>
      <label className="flex gap-2 text-sm">
        <input name="ack" type="checkbox" required /> I understand AGA Dispute Desk does not
        guarantee debt removal or credit repair results.
      </label>
      {err && <p className="text-sm text-danger">{err}</p>}
      {msg && <p className="text-sm text-green">{msg}</p>}
      <button className="btn btn-primary" type="submit">
        Submit attestation
      </button>
    </form>
  );
}
