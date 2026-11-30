"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ExceptionActions({ exceptionId }: { exceptionId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function resolve() {
    setPending(true);
    await fetch(`/api/admin/exceptions/${exceptionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "resolved" }),
    });
    setPending(false);
    router.refresh();
  }

  return (
    <button className="btn btn-secondary" disabled={pending} onClick={resolve} type="button">
      {pending ? "Saving…" : "Mark resolved"}
    </button>
  );
}
