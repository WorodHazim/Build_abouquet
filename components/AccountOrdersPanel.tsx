"use client";

import { useEffect, useState } from "react";
import { authedFetch } from "@/lib/authedFetch";
import type { Order } from "@/store/cartStore";

type OrderRow = {
  id: string;
  created_at: string;
  total_price: number;
  status: string;
  order_data: Order;
};

export function AccountOrdersPanel() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const res = await authedFetch("/api/orders");
        const json = (await res.json()) as { orders?: OrderRow[]; error?: string };
        if (!res.ok) throw new Error(json.error ?? "Failed to load orders");
        setOrders(json.orders ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load orders");
      } finally {
        setLoading(false);
      }
    }
    run();
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-xl bg-white/70 ring-1 ring-[var(--color-line)]" />
        ))}
      </div>
    );
  }
  if (error) return <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>;
  if (orders.length === 0) {
    return <p className="rounded-xl bg-white/80 p-4 text-sm text-[var(--color-muted)] ring-1 ring-[var(--color-line)]">No orders yet.</p>;
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <article key={order.id} className="rounded-xl bg-white/90 p-4 ring-1 ring-[var(--color-line)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-medium text-[var(--color-ink)]">{order.order_data.orderId ?? order.id}</p>
              <p className="text-xs text-[var(--color-muted)]">{new Date(order.created_at).toLocaleString()}</p>
            </div>
            <span className="rounded-full bg-[var(--color-canvas)] px-2 py-1 text-xs text-[var(--color-muted)]">
              {order.status}
            </span>
          </div>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            {order.order_data.items?.length ?? 0} bouquet item
            {(order.order_data.items?.length ?? 0) === 1 ? "" : "s"}
          </p>
          <p className="font-serif text-2xl text-[var(--color-ink)]">
            {new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(order.total_price ?? 0)}
          </p>
        </article>
      ))}
    </div>
  );
}

