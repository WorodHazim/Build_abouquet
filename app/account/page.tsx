"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toolbar } from "@/components/Toolbar";
import { AccountDesignsPanel } from "@/components/AccountDesignsPanel";
import { AccountOrdersPanel } from "@/components/AccountOrdersPanel";
import { useUserStore } from "@/store/userStore";

type Tab = "designs" | "orders" | "profile";

export default function AccountPage() {
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const isLoading = useUserStore((s) => s.isLoading);
  const [tab, setTab] = useState<Tab>("designs");

  useEffect(() => {
    if (!isLoading && !user) router.replace("/auth/login?next=/account");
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
        <h1 className="font-serif text-4xl text-[var(--color-ink)]">My Account</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {(["designs", "orders", "profile"] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-sm ${
                tab === id
                  ? "bg-[var(--color-ink)] text-[var(--color-parchment)]"
                  : "bg-white text-[var(--color-muted)] ring-1 ring-[var(--color-line)]"
              }`}
            >
              {id === "designs" ? "My Designs" : id === "orders" ? "My Orders" : "Profile"}
            </button>
          ))}
        </div>

        <section className="mt-6 rounded-2xl bg-white/90 p-5 ring-1 ring-black/[0.05]">
          {tab === "designs" ? <AccountDesignsPanel /> : null}
          {tab === "orders" ? <AccountOrdersPanel /> : null}
          {tab === "profile" ? (
            <div className="space-y-2 text-sm text-[var(--color-muted)]">
              <p className="font-medium text-[var(--color-ink)]">{user.email}</p>
              <p>User ID: {user.id}</p>
              <p>
                Access your designs and orders here. Visit{" "}
                <Link className="text-[var(--color-accent)] underline" href="/builder">
                  builder
                </Link>{" "}
                to create more.
              </p>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

