"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toolbar } from "@/components/Toolbar";
import { CheckoutForm } from "@/components/CheckoutForm";
import { OrderReview } from "@/components/OrderReview";
import { useCartStore } from "@/store/cartStore";
import { useUserStore } from "@/store/userStore";

export default function CheckoutPage() {
  const router = useRouter();
  const cartItems = useCartStore((s) => s.cartItems);
  const user = useUserStore((s) => s.user);
  const isLoadingUser = useUserStore((s) => s.isLoading);

  useEffect(() => {
    if (isLoadingUser) return;
    if (!user) {
      router.replace("/auth/login?next=/checkout");
      return;
    }
    if (cartItems.length === 0) router.replace("/cart");
  }, [cartItems.length, isLoadingUser, router, user]);

  if (isLoadingUser || !user || cartItems.length === 0) {
    return (
      <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
        <Toolbar />
        <main className="mx-auto w-full max-w-4xl px-4 py-16 text-center">
          <p className="text-[var(--color-muted)]">Preparing checkout...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-4xl tracking-tight text-[var(--color-ink)]">Checkout</h1>
            <p className="mt-2 text-[var(--color-muted)]">Complete your delivery and payment details.</p>
          </div>
          <Link href="/cart" className="rounded-full border border-[var(--color-line)] px-4 py-2 text-sm text-[var(--color-ink)]">
            Back to cart
          </Link>
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <CheckoutForm items={cartItems} />
          <div className="h-fit xl:sticky xl:top-24">
            <OrderReview items={cartItems} />
          </div>
        </div>
      </main>
    </div>
  );
}

