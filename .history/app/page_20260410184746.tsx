import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(139,115,85,0.12) 0%, transparent 55%)",
          }}
        />
        <div className="relative max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-[var(--color-muted)]">
            Build a Bouquet
          </p>

          <h1 className="mt-4 font-serif text-4xl font-medium leading-tight tracking-tight text-[var(--color-ink)] sm:text-5xl md:text-6xl">
            Custom bouquets,
            <br />
            <span className="text-[var(--color-accent)]">crafted in glass</span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
            Permanent pipe-cleaner flowers, arranged by you—or composed by our
            AI atelier. Explore the builder, browse individual flowers, shop
            flowers directly, and discover each bloom’s story.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              href="/builder"
              className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full bg-[var(--color-ink)] px-8 text-sm font-medium tracking-wide text-[var(--color-parchment)] transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              Open builder
            </Link>

            <Link
              href="/flowers"
              className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full border border-[var(--color-line)] bg-transparent px-8 text-sm font-medium tracking-wide text-[var(--color-ink)] transition-colors duration-300 hover:bg-white/70"
            >
              Explore flowers
            </Link>

            <Link
              href="/shop/flowers"
              className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full border border-[var(--color-line)] bg-transparent px-8 text-sm font-medium tracking-wide text-[var(--color-ink)] transition-colors duration-300 hover:bg-white/70"
            >
              Shop flowers
            </Link>

            <Link
              href="/bouquets"
              className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full border border-[var(--color-line)] bg-transparent px-8 text-sm font-medium tracking-wide text-[var(--color-ink)] transition-colors duration-300 hover:bg-white/70"
            >
              Shop bouquets
            </Link>
          </div>

          <p className="mt-4 text-sm text-[var(--color-muted)]">
            Cart &amp; checkout in Phase 4
          </p>
        </div>
      </main>
    </div>
  );
}