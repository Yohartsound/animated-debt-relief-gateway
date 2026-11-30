"use client";

import { useState } from "react";

export function BillingCheckoutButton() {
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div>
      <button
        className="btn btn-secondary mt-2"
        type="button"
        onClick={async () => {
          const res = await fetch("/api/billing/checkout", { method: "POST" });
          const json = (await res.json()) as { error?: string; message?: string };
          setMsg(json.error ?? json.message ?? "No checkout session created");
        }}
      >
        Checkout (blocked unless billing enabled)
      </button>
      {msg && <p className="mt-2 text-sm text-muted">{msg}</p>}
    </div>
  );
}
