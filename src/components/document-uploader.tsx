"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function DocumentUploader() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setOk(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch("/api/documents", { method: "POST", body: fd });
    const json = (await res.json()) as { error?: string };
    setPending(false);
    if (!res.ok) {
      setError(json.error ?? "Upload failed");
      return;
    }
    setOk("Uploaded. Processing job queued.");
    form.reset();
    router.refresh();
  }

  return (
    <form className="panel space-y-4 p-5" onSubmit={onSubmit}>
      <label className="field">
        <span>Document type</span>
        <select name="classification" defaultValue="unclassified">
          <option value="credit_report">Credit report</option>
          <option value="collection_notice">Collection notice</option>
          <option value="account_statement">Account statement</option>
          <option value="correspondence">Correspondence</option>
          <option value="evidence">Evidence</option>
          <option value="unclassified">Unclassified</option>
        </select>
      </label>
      <label className="field">
        <span>Upload a notice, report, or evidence file</span>
        <input name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.txt,.csv" />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      {ok && <p className="text-sm text-green">{ok}</p>}
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending ? "Uploading…" : "Upload securely"}
      </button>
    </form>
  );
}
