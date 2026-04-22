"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toolbar } from "@/components/Toolbar";
import { authedFetch } from "@/lib/authedFetch";
import { useUserStore } from "@/store/userStore";

type AdminOrder = {
  id: string;
  created_at: string;
  user_id: string;
  total_price: number;
  status: string;
  order_data: { orderId?: string };
};

export default function AdminPage() {
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const isAdmin = useUserStore((s) => s.isAdmin);
  const isLoadingUser = useUserStore((s) => s.isLoading);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoadingUser) return;
    if (!user) {
      router.replace("/auth/login?next=/admin");
      return;
    }
    if (!isAdmin) return;
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const res = await authedFetch("/api/orders");
        const json = (await res.json()) as {
          orders?: AdminOrder[];
          revenue?: number;
          error?: string;
        };
        if (!res.ok) throw new Error(json.error ?? "Failed to load admin orders");
        setOrders(json.orders ?? []);
        setRevenue(json.revenue ?? 0);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [isAdmin, isLoadingUser, router, user]);

  if (isLoadingUser || !user) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
        <Toolbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center text-[var(--color-muted)]">
          Loading admin...
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
        <Toolbar />
        <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center">
          <p className="text-[var(--color-muted)]">Admin access required.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="font-serif text-4xl text-[var(--color-ink)]">Admin Dashboard</h1>
        {loading ? (
          <div className="mt-6 grid gap-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 animate-pulse rounded-xl bg-white/70 ring-1 ring-[var(--color-line)]" />
            ))}
          </div>
        ) : error ? (
          <p className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-white/90 p-4 ring-1 ring-[var(--color-line)]">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">Orders</p>
                <p className="font-serif text-3xl text-[var(--color-ink)]">{orders.length}</p>
              </div>
              <div className="rounded-xl bg-white/90 p-4 ring-1 ring-[var(--color-line)] sm:col-span-2">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">Revenue</p>
                <p className="font-serif text-3xl text-[var(--color-ink)]">
                  {new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(revenue)}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {orders.slice(0, 20).map((order) => (
                <article key={order.id} className="rounded-xl bg-white/90 p-4 ring-1 ring-[var(--color-line)]">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">{order.order_data.orderId ?? order.id}</p>
                      <p className="text-xs text-[var(--color-muted)]">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <p className="font-medium text-[var(--color-ink)]">
                      {new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(order.total_price)}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">User: {order.user_id}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

