"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BrandLink } from "@/components/ui";

type Mode = "login" | "signup" | "forgot" | "reset";

export function AuthForm({
  mode,
  resetToken,
}: {
  mode: Mode;
  resetToken?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string> = {};
    fd.forEach((v, k) => {
      payload[k] = String(v);
    });
    if (mode === "reset" && resetToken) payload.token = resetToken;

    const endpoint =
      mode === "login"
        ? "/api/auth/login"
        : mode === "signup"
          ? "/api/auth/signup"
          : mode === "forgot"
            ? "/api/auth/forgot-password"
            : "/api/auth/reset-password";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { error?: string; next?: string; ok?: boolean };
    setPending(false);
    if (!res.ok) {
      setError(json.error ?? "Something went wrong");
      return;
    }
    if (mode === "forgot") {
      setNotice("If that email exists, a reset link was queued. Check the demo email outbox or your inbox.");
      return;
    }
    if (mode === "reset") {
      setNotice("Password updated. You can sign in now.");
      router.push("/login");
      return;
    }
    router.push(json.next ?? "/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <BrandLink />
      <div className="panel mt-8 p-6 md:p-8">
        <h1 className="font-serif text-2xl text-charcoal">
          {mode === "login" && "Welcome back"}
          {mode === "signup" && "Create your account"}
          {mode === "forgot" && "Reset password"}
          {mode === "reset" && "Choose a new password"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Plain-language dispute tools. No guarantees of debt removal.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          {mode === "signup" && (
            <label className="field">
              <span>Full name</span>
              <input name="fullName" required autoComplete="name" />
            </label>
          )}
          {(mode === "login" || mode === "signup" || mode === "forgot") && (
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
          )}
          {(mode === "login" || mode === "signup" || mode === "reset") && (
            <label className="field">
              <span>Password</span>
              <input
                name="password"
                type="password"
                required
                minLength={10}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </label>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          {notice && <p className="text-sm text-green">{notice}</p>}
          <button className="btn btn-primary w-full" disabled={pending} type="submit">
            {pending ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Sign up" : "Continue"}
          </button>
        </form>
        <div className="mt-5 space-y-2 text-sm text-muted">
          {mode === "login" && (
            <>
              <p>
                New here? <Link className="text-green" href="/signup">Create an account</Link>
              </p>
              <p>
                <Link className="text-green" href="/forgot-password">Forgot password?</Link>
              </p>
            </>
          )}
          {mode === "signup" && (
            <p>
              Already have an account? <Link className="text-green" href="/login">Sign in</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
