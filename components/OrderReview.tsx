"use client";

import type { CartItem } from "@/store/cartStore";
import { DELIVERY_FEE, cartSubtotal } from "@/lib/pricing";

type OrderReviewProps = {
  items: CartItem[];
};

function money(n: number) {
  return new Intl.NumberFormat("en-AE", { style: "currency", currency: "AED" }).format(n);
}

export function OrderReview({ items }: OrderReviewProps) {
  const subtotal = cartSubtotal(items);
  const total = subtotal + DELIVERY_FEE;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <aside className="rounded-2xl bg-white/90 p-5 shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05]">
      <h3 className="font-serif text-2xl tracking-tight text-[var(--color-ink)]">Order review</h3>
      <p className="mt-1 text-sm text-[var(--color-muted)]">{itemCount} item{itemCount === 1 ? "" : "s"} in cart</p>
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-[var(--color-muted)]">
          <span>Bouquet subtotal</span>
          <span className="tabular-nums">{money(subtotal)}</span>
        </div>
        <div className="flex justify-between text-[var(--color-muted)]">
          <span>Delivery fee</span>
          <span className="tabular-nums">{money(DELIVERY_FEE)}</span>
        </div>
        <div className="flex justify-between border-t border-[var(--color-line)] pt-2 font-medium text-[var(--color-ink)]">
          <span>Total</span>
          <span className="tabular-nums">{money(total)}</span>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.cartItemId} className="rounded-xl bg-[var(--color-canvas)]/80 p-3">
            {item.type === "custom-bouquet" ? (
              <>
                <p className="text-sm font-medium text-[var(--color-ink)]">Custom bouquet x{item.quantity}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  {item.bouquet.items.length} stems
                  {item.bouquet.wrap ? ` · ${item.bouquet.wrap.name}` : ""}
                  {item.bouquet.ribbon ? ` · ${item.bouquet.ribbon.name}` : ""}
                  {item.bouquet.holder ? ` · ${item.bouquet.holder.name}` : ""}
                </p>
                {item.bouquet.generatedMessage ? (
                  <p className="mt-2 line-clamp-3 text-xs text-[var(--color-muted)]">
                    {item.bouquet.generatedMessage}
                  </p>
                ) : null}
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--color-ink)]">{item.product.name} x{item.quantity}</p>
                <p className="text-xs text-[var(--color-muted)]">
                  {item.type === "ready-bouquet" ? "Ready bouquet" : "Carefully boxed"}
                </p>
              </>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}

