"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AccountDeleteButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      className="btn btn-danger"
      type="button"
      disabled={pending}
      onClick={async () => {
        if (!confirm("Delete your account and purge uploaded documents?")) return;
        setPending(true);
        await fetch("/api/account/delete", { method: "POST" });
        setPending(false);
        router.push("/");
        router.refresh();
      }}
    >
      {pending ? "Deleting…" : "Delete account & purge documents"}
    </button>
  );
}
