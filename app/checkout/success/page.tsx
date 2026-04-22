"use client";

import Link from "next/link";
import { Toolbar } from "@/components/Toolbar";
import { useCartStore } from "@/store/cartStore";

function money(n: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(n);
}

export default function CheckoutSuccessPage() {
  const order = useCartStore((s) => s.lastOrder);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-2xl bg-white/90 p-6 shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05] sm:p-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
            ✓
          </div>
          <h1 className="mt-4 font-serif text-4xl tracking-tight text-[var(--color-ink)]">Order confirmed</h1>
          <p className="mt-2 text-[var(--color-muted)]">
            Thank you for your order. Your bouquet is now queued for atelier preparation.
          </p>

          {!order ? (
            <div className="mt-6 rounded-xl bg-[var(--color-canvas)]/80 p-4">
              <p className="text-sm text-[var(--color-muted)]">No order summary found. Start a new bouquet below.</p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-[var(--color-canvas)]/85 p-4">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">Order reference</p>
                <p className="mt-1 font-medium text-[var(--color-ink)]">{order.orderId}</p>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
                <p className="mt-3 text-sm text-[var(--color-muted)]">
                  {order.customer.fullName} · {order.customer.email}
                </p>
                <p className="text-sm text-[var(--color-muted)]">
                  {order.delivery.recipientName}, {order.delivery.city}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-canvas)]/85 p-4">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">Total paid</p>
                <p className="mt-1 font-serif text-3xl text-[var(--color-ink)]">{money(order.pricing.total)}</p>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  Delivery on {new Date(order.delivery.deliveryDate).toLocaleDateString()}
                </p>
                <p className="text-sm text-[var(--color-muted)]">
                  {order.items.length} bouquet item{order.items.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--color-canvas)]/85 p-4 md:col-span-2">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">Bouquet summary</p>
                <ul className="mt-2 space-y-1 text-sm text-[var(--color-ink)]">
                  {order.items.map((item) => (
                    <li key={item.cartItemId}>
                      {item.type === "custom-bouquet" ? (
                        <>
                          {item.quantity}x custom bouquet · {item.bouquet.items.length} stems
                          {item.bouquet.wrap ? ` · ${item.bouquet.wrap.name}` : ""}
                          {item.bouquet.ribbon ? ` · ${item.bouquet.ribbon.name}` : ""}
                        </>
                      ) : (
                        <>
                          {item.quantity}x {item.product.name}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                {order.cardMessage ? (
                  <blockquote className="mt-3 rounded-lg border-l-2 border-[var(--color-accent)] bg-white/65 px-3 py-2 text-sm text-[var(--color-ink)]">
                    {order.cardMessage}
                  </blockquote>
                ) : null}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/builder" className="rounded-xl bg-[var(--color-ink)] px-6 py-3 text-center text-sm font-medium text-[var(--color-parchment)]">
              Return to builder
            </Link>
            <Link href="/cart" className="rounded-xl border border-[var(--color-line)] px-6 py-3 text-center text-sm font-medium text-[var(--color-ink)]">
              View cart
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

