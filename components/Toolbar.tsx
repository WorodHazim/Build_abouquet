"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { assertSupabaseClient, hasSupabaseEnv } from "@/lib/supabaseClient";
import { useCartStore } from "@/store/cartStore";
import { useUserStore } from "@/store/userStore";

export function Toolbar() {
  const pathname = usePathname();
  const cartCount = useCartStore((s) =>
    s.cartItems.reduce((sum, item) => sum + item.quantity, 0)
  );
  const user = useUserStore((s) => s.user);

  const links = [
    { href: "/builder", label: "Builder" },
    { href: "/cart", label: "Cart" },
    { href: "/checkout", label: "Checkout" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-line)] bg-[var(--color-parchment)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="group flex items-center gap-2 text-[var(--color-ink)]"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-ink)] text-lg text-[var(--color-parchment)] transition-transform duration-300 group-hover:scale-105"
              aria-hidden
            >
              ✿
            </span>
            <div className="min-w-0">
              <p className="truncate font-serif text-lg font-medium tracking-tight sm:text-xl">
                Build a Bouquet
              </p>
              <p className="hidden text-[11px] uppercase tracking-[0.18em] text-[var(--color-muted)] sm:block">
                Pipe-cleaner atelier
              </p>
            </div>
          </Link>
        </div>
        <nav className="flex items-center gap-2" aria-label="Main navigation">
          {links.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition-colors ${
                  active
                    ? "bg-[var(--color-ink)] text-[var(--color-parchment)] ring-[var(--color-ink)]"
                    : "bg-[var(--color-canvas)] text-[var(--color-muted)] ring-[var(--color-line)] hover:text-[var(--color-ink)]"
                }`}
              >
                {link.label}
                {link.href === "/cart" ? ` (${cartCount})` : ""}
              </Link>
            );
          })}
          {user ? (
            <>
              <Link
                href="/account"
                className="rounded-full bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] ring-1 ring-[var(--color-line)] hover:text-[var(--color-ink)]"
              >
                Account
              </Link>
              <button
                type="button"
                onClick={async () => {
                  if (!hasSupabaseEnv) return;
                  await assertSupabaseClient().auth.signOut();
                }}
                className="rounded-full bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] ring-1 ring-[var(--color-line)] hover:text-[var(--color-ink)]"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="rounded-full bg-[var(--color-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] ring-1 ring-[var(--color-line)] hover:text-[var(--color-ink)]"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
