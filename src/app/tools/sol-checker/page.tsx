"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandLink } from "@/components/ui";
import { listSolStates } from "@/lib/legal/sol-rules";

const SOL_STATES = listSolStates();

type SolResult = {
  stateName: string;
  litigationSolYears: number | null;
  litigationStatus: string;
  reportingExpirationNote: string;
  enforceabilityNote: string;
  collectionRestrictionNote: string;
  judgmentNote: string;
  uncertainty: string[];
  missingInformation: string[];
  citations: { label: string; url: string }[];
  disclaimer: string;
};

export default function SolCheckerPage() {
  const [result, setResult] = useState<SolResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/tools/sol-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        state: fd.get("state"),
        category: fd.get("category"),
        referenceDate: fd.get("referenceDate") || undefined,
        hasJudgment: fd.get("hasJudgment") === "on",
      }),
    });
    const json = (await res.json()) as { error?: string; result?: SolResult };
    setPending(false);
    if (!res.ok || !json.result) {
      setError(json.error ?? "Could not run check");
      return;
    }
    setResult(json.result);
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <BrandLink />
      <h1 className="mt-8 font-serif text-3xl text-charcoal">Free statute-of-limitations checker</h1>
      <p className="mt-3 text-muted">
        No account required. We separate <strong>litigation SOL</strong>,{" "}
        <strong>credit-reporting expiration</strong>, <strong>enforceability</strong>,{" "}
        <strong>collection restrictions</strong>, and <strong>judgments</strong>. Missing facts mean
        uncertainty — never a promise you are safe.
      </p>

      <form className="panel mt-8 grid gap-4 p-6 md:grid-cols-2" onSubmit={onSubmit}>
        <label className="field">
          <span>State</span>
          <select name="state" required defaultValue="CA">
            {SOL_STATES.map((s) => (
              <option key={s.state} value={s.state}>
                {s.state} — {s.stateName}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Debt category</span>
          <select name="category" defaultValue="credit_card">
            <option value="credit_card">Credit card</option>
            <option value="medical">Medical</option>
            <option value="personal_loan">Personal loan</option>
            <option value="auto_deficiency">Auto deficiency</option>
            <option value="open_account">Open account</option>
            <option value="written_contract">Written contract</option>
            <option value="judgment">Judgment</option>
            <option value="unknown">Unknown</option>
          </select>
        </label>
        <label className="field md:col-span-2">
          <span>Reference date (last payment / delinquency / charge-off)</span>
          <input name="referenceDate" type="date" />
        </label>
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input name="hasJudgment" type="checkbox" /> There is already a court judgment
        </label>
        {error && <p className="text-sm text-danger md:col-span-2">{error}</p>}
        <button className="btn btn-primary md:col-span-2" disabled={pending} type="submit">
          {pending ? "Checking…" : "Check (free)"}
        </button>
      </form>

      {result && (
        <section className="panel mt-8 space-y-4 p-6 text-sm">
          <h2 className="font-serif text-2xl text-charcoal">{result.stateName} results</h2>
          <p>
            <strong>Litigation SOL status:</strong> {result.litigationStatus}
            {result.litigationSolYears != null ? ` · modeled ~${result.litigationSolYears} years` : ""}
          </p>
          <p>
            <strong>Reporting expiration:</strong> {result.reportingExpirationNote}
          </p>
          <p>
            <strong>Enforceability:</strong> {result.enforceabilityNote}
          </p>
          <p>
            <strong>Collection restrictions:</strong> {result.collectionRestrictionNote}
          </p>
          <p>
            <strong>Judgments:</strong> {result.judgmentNote}
          </p>
          {result.missingInformation.length > 0 && (
            <div>
              <strong>Missing information</strong>
              <ul className="mt-1 list-disc pl-5 text-muted">
                {result.missingInformation.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {result.uncertainty.length > 0 && (
            <div>
              <strong>Uncertainty / caveats</strong>
              <ul className="mt-1 list-disc pl-5 text-muted">
                {result.uncertainty.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <strong>Sources</strong>
            <ul className="mt-1 list-disc pl-5">
              {result.citations.map((c) => (
                <li key={c.url}>
                  <a className="text-green underline" href={c.url} target="_blank" rel="noreferrer">
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-muted">{result.disclaimer}</p>
          <Link href="/signup" className="btn btn-secondary inline-flex">
            Create a free account for document analysis
          </Link>
        </section>
      )}
    </main>
  );
}
