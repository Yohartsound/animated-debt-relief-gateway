"use client";

import { FormEvent, useState } from "react";

export function SupportForm() {
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject: fd.get("subject"),
        body: fd.get("body"),
      }),
    });
    setMsg(res.ok ? "Support ticket filed — admins will see an exception." : "Could not submit");
    if (res.ok) e.currentTarget.reset();
  }

  return (
    <form className="panel space-y-3 p-5" onSubmit={onSubmit}>
      <h2 className="font-serif text-xl">Support</h2>
      <label className="field">
        <span>Subject</span>
        <input name="subject" required />
      </label>
      <label className="field">
        <span>How can we help?</span>
        <textarea name="body" required rows={4} />
      </label>
      {msg && <p className="text-sm text-green">{msg}</p>}
      <button className="btn btn-primary" type="submit">
        Submit
      </button>
    </form>
  );
}
