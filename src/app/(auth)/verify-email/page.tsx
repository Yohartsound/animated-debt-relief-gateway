"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BrandLink } from "@/components/ui";

function VerifyInner() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  useEffect(() => {
    if (!token) {
      setStatus("err");
      return;
    }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(async (res) => setStatus(res.ok ? "ok" : "err"));
  }, [token]);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
      <BrandLink />
      <div className="panel mt-8 p-8">
        <h1 className="font-serif text-2xl">Email verification</h1>
        <p className="mt-3 text-sm text-muted">
          {status === "idle" && "Confirming your email…"}
          {status === "ok" && "Email verified. You can continue to your dashboard."}
          {status === "err" && "This verification link is invalid or expired."}
        </p>
        <Link href="/dashboard" className="btn btn-primary mt-6 inline-flex">
          Continue
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyInner />
    </Suspense>
  );
}
