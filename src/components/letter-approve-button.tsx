"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LetterApproveButton({ letterId }: { letterId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function approve() {
    setPending(true);
    await fetch(`/api/letters/${letterId}/approve`, { method: "POST" });
    // Process jobs immediately for responsive demo UX.
    await fetch("/api/jobs/tick", { method: "POST" });
    setPending(false);
    router.refresh();
  }

  return (
    <button className="btn btn-primary" disabled={pending} onClick={approve} type="button">
      {pending ? "Approving…" : "Approve & queue sandbox send"}
    </button>
  );
}
