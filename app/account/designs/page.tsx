"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toolbar } from "@/components/Toolbar";
import { AccountDesignsPanel } from "@/components/AccountDesignsPanel";
import { useUserStore } from "@/store/userStore";

export default function AccountDesignsPage() {
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const isLoading = useUserStore((s) => s.isLoading);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login?next=/account/designs");
  }, [isLoading, router, user]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
        <Toolbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center text-[var(--color-muted)]">
          Loading account...
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-serif text-4xl text-[var(--color-ink)]">My Designs</h1>
        <section className="mt-6 rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
          <AccountDesignsPanel />
        </section>
      </main>
    </div>
  );
}

