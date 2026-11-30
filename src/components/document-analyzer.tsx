"use client";

import { FormEvent, useState } from "react";

type Finding = {
  id: string;
  issue: string;
  detail: string;
  doesNotAssumeViolation: boolean;
};

type Analysis = {
  provider: string;
  documentKind: string;
  findings: Finding[];
  disclaimer: string;
};

export function DocumentAnalyzer() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch("/api/tools/analyze-document", { method: "POST", body: fd });
    const json = (await res.json()) as { error?: string; analysis?: Analysis };
    setPending(false);
    if (!res.ok || !json.analysis) {
      setError(json.error ?? "Analysis failed");
      return;
    }
    setAnalysis(json.analysis);
  }

  return (
    <div className="panel space-y-4 p-5">
      <div>
        <h2 className="font-serif text-xl text-charcoal">Free document analyzer</h2>
        <p className="mt-1 text-sm text-muted">
          For verified accounts. Cross-bureau differences are never assumed to be violations. No
          outcome guarantees.
        </p>
      </div>
      <form className="grid gap-3 md:grid-cols-[1fr_auto_auto]" onSubmit={onSubmit}>
        <label className="field">
          <span>File (PDF/image/text)</span>
          <input name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.txt,.webp" />
        </label>
        <label className="field">
          <span>Hint</span>
          <select name="kindHint" defaultValue="">
            <option value="">Auto</option>
            <option value="credit_report">Credit report</option>
            <option value="collection_notice">Collection notice</option>
          </select>
        </label>
        <button className="btn btn-secondary self-end" type="submit" disabled={pending}>
          {pending ? "Analyzing…" : "Analyze"}
        </button>
      </form>
      {error && <p className="text-sm text-danger">{error}</p>}
      {analysis && (
        <div className="space-y-3 border-t border-line pt-4 text-sm">
          <p>
            Kind: <strong>{analysis.documentKind}</strong> · Provider: {analysis.provider}
          </p>
          {analysis.findings.map((f) => (
            <div key={f.id} className="rounded-xl bg-cream-deep/60 p-3">
              <p className="font-medium">{f.issue}</p>
              <p className="mt-1 text-muted">{f.detail}</p>
              <p className="mt-1 text-xs text-green">doesNotAssumeViolation: true</p>
            </div>
          ))}
          <p className="text-xs text-muted">{analysis.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
