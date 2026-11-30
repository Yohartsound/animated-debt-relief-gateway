"use client";

import { FormEvent, useEffect, useState } from "react";

type Msg = { id: string; role: string; content: string };

export function AssistantChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    fetch("/api/assistant")
      .then((r) => r.json())
      .then((j) => setMessages(j.messages ?? []));
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const message = String(fd.get("message") || "").trim();
    if (!message) return;
    setPending(true);
    e.currentTarget.reset();
    const res = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const json = (await res.json()) as { reply?: string };
    const reload = await fetch("/api/assistant").then((r) => r.json());
    setMessages(reload.messages ?? []);
    setPending(false);
    void json;
  }

  return (
    <div className="panel flex min-h-[480px] flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.length === 0 && (
          <p className="text-sm text-muted">
            Try: “What should I do next on my open cases?”
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
              m.role === "user"
                ? "ml-auto bg-green text-white"
                : "bg-cream-deep text-ink"
            }`}
          >
            {m.content}
          </div>
        ))}
      </div>
      <form className="flex gap-2 border-t border-line p-4" onSubmit={onSubmit}>
        <input
          className="flex-1 rounded-xl border border-line px-3 py-2"
          name="message"
          placeholder="Ask a question…"
          required
        />
        <button className="btn btn-primary" disabled={pending} type="submit">
          Send
        </button>
      </form>
    </div>
  );
}
