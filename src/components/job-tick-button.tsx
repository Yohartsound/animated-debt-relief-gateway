"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function JobTickButton() {
  const router = useRouter();
  const [label, setLabel] = useState("Run due jobs");

  async function tick() {
    setLabel("Running…");
    const res = await fetch("/api/jobs/tick", { method: "POST" });
    const json = (await res.json()) as { processed?: number };
    setLabel(`Processed ${json.processed ?? 0}`);
    router.refresh();
    setTimeout(() => setLabel("Run due jobs"), 1500);
  }

  return (
    <button className="btn btn-primary" onClick={tick} type="button">
      {label}
    </button>
  );
}
