"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CaseActions({
  caseId,
  documents,
}: {
  caseId: string;
  documents: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function linkEvidence(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/cases/${caseId}/evidence`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: fd.get("documentId"),
        note: fd.get("note") || undefined,
      }),
    });
    if (!res.ok) {
      setErr("Could not link evidence");
      return;
    }
    setMsg("Evidence linked");
    router.refresh();
  }

  async function draftLetter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/letters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseId,
        templateKey: fd.get("templateKey"),
        toName: fd.get("toName"),
        toStreet: fd.get("toStreet"),
        toCity: fd.get("toCity"),
        toState: fd.get("toState"),
        toZip: fd.get("toZip"),
      }),
    });
    if (!res.ok) {
      setErr("Could not draft letter");
      return;
    }
    setMsg("Letter drafted — review on Letters");
    router.refresh();
  }

  async function runAnalysis() {
    setErr(null);
    const res = await fetch(`/api/cases/${caseId}/analyze`, { method: "POST" });
    if (!res.ok) {
      setErr("Could not run dispute analysis");
      return;
    }
    setMsg("Dispute intelligence completed — check timeline/strategy");
    router.refresh();
  }

  async function addReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/replies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caseId,
        summary: fd.get("summary"),
      }),
    });
    if (!res.ok) {
      setErr("Could not record reply");
      return;
    }
    setMsg("Reply queued for review job");
    router.refresh();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="panel space-y-3 p-4" onSubmit={linkEvidence}>
        <h3 className="font-semibold">Link evidence</h3>
        <label className="field">
          <span>Document</span>
          <select name="documentId" required>
            <option value="">Select…</option>
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Note</span>
          <input name="note" />
        </label>
        <button className="btn btn-secondary" type="submit">
          Link
        </button>
      </form>

      <form className="panel space-y-3 p-4" onSubmit={draftLetter}>
        <h3 className="font-semibold">Draft letter</h3>
        <label className="field">
          <span>Template</span>
          <select name="templateKey" defaultValue="debt_validation">
            <option value="debt_validation">Debt validation</option>
            <option value="cra_dispute">CRA dispute</option>
          </select>
        </label>
        <label className="field">
          <span>To name</span>
          <input name="toName" required />
        </label>
        <label className="field">
          <span>Street</span>
          <input name="toStreet" required />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="field">
            <span>City</span>
            <input name="toCity" required />
          </label>
          <label className="field">
            <span>ST</span>
            <input name="toState" required maxLength={2} />
          </label>
          <label className="field">
            <span>ZIP</span>
            <input name="toZip" required />
          </label>
        </div>
        <button className="btn btn-secondary" type="submit">
          Draft
        </button>
      </form>

      <div className="panel space-y-3 p-4">
        <h3 className="font-semibold">Dispute intelligence</h3>
        <p className="text-xs text-muted">
          Finds account gaps, inconsistencies, and verified statute citations. High-risk items go to
          human review. No removal guarantees.
        </p>
        <button className="btn btn-secondary" type="button" onClick={runAnalysis}>
          Analyze case
        </button>
      </div>

      <form className="panel space-y-3 p-4" onSubmit={addReply}>
        <h3 className="font-semibold">Record inbound reply</h3>
        <p className="text-xs text-muted">
          Demo intake without postal webhooks. Triggers AI/human review job.
        </p>
        <label className="field">
          <span>Summary</span>
          <textarea name="summary" required rows={4} />
        </label>
        <button className="btn btn-secondary" type="submit">
          Queue review
        </button>
      </form>

      {(msg || err) && (
        <p className={`lg:col-span-3 text-sm ${err ? "text-danger" : "text-green"}`}>
          {err ?? msg}
        </p>
      )}
    </div>
  );
}
