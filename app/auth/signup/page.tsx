"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { assertSupabaseClient, hasSupabaseEnv } from "@/lib/supabaseClient";
import { Toolbar } from "@/components/Toolbar";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSupabaseEnv) {
      setError("Supabase is not configured. Add environment variables first.");
      return;
    }
    setError(null);
    setNotice(null);
    setIsLoading(true);
    const supabase = assertSupabaseClient();
    const { error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setIsLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    setNotice("Account created. If email confirmation is enabled, check your inbox.");
    router.push("/builder");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10">
        <form
          onSubmit={onSubmit}
          className="w-full rounded-2xl bg-white/90 p-6 shadow-[0_20px_56px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05]"
        >
          <h1 className="font-serif text-3xl text-[var(--color-ink)]">Create account</h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Save designs, checkout securely, and track orders.
          </p>
          <label className="mt-4 block text-sm text-[var(--color-muted)]">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5"
            />
          </label>
          <label className="mt-3 block text-sm text-[var(--color-muted)]">
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-line)] px-3 py-2.5"
            />
          </label>
          {error ? <p className="mt-3 text-sm text-rose-700">{error}</p> : null}
          {notice ? <p className="mt-3 text-sm text-emerald-700">{notice}</p> : null}
          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 w-full rounded-xl bg-[var(--color-ink)] py-3 text-sm font-medium text-[var(--color-parchment)] disabled:opacity-60"
          >
            {isLoading ? "Creating account..." : "Sign up"}
          </button>
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            Already have an account?{" "}
            <Link className="text-[var(--color-accent)] underline" href="/auth/login">
              Log in
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}

