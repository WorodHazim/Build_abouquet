"use client";

import Link from "next/link";
import { Toolbar } from "@/components/Toolbar";
import { CartSummaryCard } from "@/components/CartSummaryCard";
import { useCartStore } from "@/store/cartStore";
import { DELIVERY_FEE, cartSubtotal, cartTotal } from "@/lib/pricing";

function money(n: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(n);
}

export default function CartPage() {
  const cartItems = useCartStore((s) => s.cartItems);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const updateCartItem = useCartStore((s) => s.updateCartItem);

  const subtotal = cartSubtotal(cartItems);
  const total = cartTotal(cartItems);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl tracking-tight text-[var(--color-ink)]">Cart</h1>
        <p className="mt-2 text-[var(--color-muted)]">Review your bouquet and proceed to checkout.</p>

        {cartItems.length === 0 ? (
          <section className="mt-8 rounded-2xl bg-white/85 p-10 text-center shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05]">
            <p className="font-serif text-3xl text-[var(--color-ink)]">Your cart is empty</p>
            <p className="mt-2 text-[var(--color-muted)]">Design a bouquet first, then add it to your cart.</p>
            <Link href="/builder" className="mt-6 inline-flex rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-[var(--color-parchment)]">
              Go to builder
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {cartItems.map((item) => (
                <CartSummaryCard
                  key={item.cartItemId}
                  item={item}
                  onRemove={() => removeFromCart(item.cartItemId)}
                  onInc={() => updateCartItem(item.cartItemId, item.quantity + 1)}
                  onDec={() => updateCartItem(item.cartItemId, Math.max(1, item.quantity - 1))}
                />
              ))}
            </section>
            <aside className="h-fit rounded-2xl bg-white/90 p-5 shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05] xl:sticky xl:top-24">
              <h2 className="font-serif text-2xl text-[var(--color-ink)]">Order summary</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[var(--color-muted)]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{money(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[var(--color-muted)]">
                  <span>Delivery fee</span>
                  <span className="tabular-nums">{money(DELIVERY_FEE)}</span>
                </div>
                <div className="flex justify-between border-t border-[var(--color-line)] pt-2 text-[var(--color-ink)]">
                  <span className="font-medium">Total</span>
                  <span className="font-medium tabular-nums">{money(total)}</span>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Link href="/checkout" className="block w-full rounded-xl bg-[var(--color-ink)] px-4 py-3 text-center text-sm font-medium text-[var(--color-parchment)]">
                  Proceed to checkout
                </Link>
                <Link href="/builder" className="block w-full rounded-xl border border-[var(--color-line)] px-4 py-3 text-center text-sm font-medium text-[var(--color-ink)]">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

