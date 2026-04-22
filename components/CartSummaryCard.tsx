"use client";

import Image from "next/image";
import { BouquetThumbnail } from "@/components/BouquetThumbnail";
import type { CartItem } from "@/store/cartStore";

type CartSummaryCardProps = {
  item: CartItem;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
};

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
  }).format(n);
}

export function CartSummaryCard({
  item,
  onInc,
  onDec,
  onRemove,
}: CartSummaryCardProps) {
  if (item.type === "ready-bouquet" || item.type === "flower") {
    const product = item.product;

    return (
      <article className="rounded-2xl bg-white/90 p-4 shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05] sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex items-center justify-center rounded-2xl bg-[var(--color-canvas)] p-4 md:w-[220px]">
            <Image
              src={product.detailImage || product.image}
              alt={product.name}
              width={180}
              height={180}
              className="h-auto max-h-[180px] w-auto max-w-full rounded-xl object-contain"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl tracking-tight text-[var(--color-ink)]">
                  {product.name}
                </h3>
                <p className="text-xs text-[var(--color-muted)]">
                  {item.type === "flower" ? "Single flower" : "Ready bouquet"} · Added{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={onRemove}
                className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs font-medium text-[var(--color-muted)] hover:bg-[var(--color-canvas)]"
              >
                Remove
              </button>
            </div>

            {product.readyBouquetDetails?.description ? (
              <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
                {product.readyBouquetDetails.description}
              </p>
            ) : null}

            {product.readyBouquetDetails?.includes?.length ? (
              <ul className="mt-3 grid gap-1 text-sm text-[var(--color-muted)]">
                {product.readyBouquetDetails.includes.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDec}
                  className="h-8 w-8 rounded-full border border-[var(--color-line)] text-[var(--color-ink)]"
                >
                  -
                </button>
                <span className="min-w-8 text-center text-sm font-medium tabular-nums text-[var(--color-ink)]">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={onInc}
                  className="h-8 w-8 rounded-full border border-[var(--color-line)] text-[var(--color-ink)]"
                >
                  +
                </button>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">
                  Line total
                </p>
                <p className="font-serif text-2xl text-[var(--color-ink)]">
                  {formatMoney(product.price * item.quantity)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const bouquet = item.bouquet;
  const wrapId = bouquet.wrap?.id ?? null;
  const holderId = bouquet.holder?.id ?? null;

  return (
    <article className="rounded-2xl bg-white/90 p-4 shadow-[0_18px_48px_-24px_rgba(26,23,20,0.24)] ring-1 ring-black/[0.05] sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="md:w-[220px]">
          <BouquetThumbnail
            items={bouquet.items}
            wrapId={wrapId}
            holderId={holderId}
            arrangementMode={bouquet.arrangementMode}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl tracking-tight text-[var(--color-ink)]">
                Custom Bouquet
              </h3>
              <p className="text-xs text-[var(--color-muted)]">
                Added {new Date(item.createdAt).toLocaleString()}
              </p>
            </div>

            <button
              type="button"
              onClick={onRemove}
              className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs font-medium text-[var(--color-muted)] hover:bg-[var(--color-canvas)]"
            >
              Remove
            </button>
          </div>

          <ul className="mt-3 grid gap-1 text-sm text-[var(--color-muted)]">
            {Object.entries(
              bouquet.items.reduce<Record<string, number>>((acc, stem) => {
                acc[stem.name] = (acc[stem.name] ?? 0) + 1;
                return acc;
              }, {})
            ).map(([name, qty]) => (
              <li key={name}>
                {qty}x {name}
              </li>
            ))}
          </ul>

          {bouquet.generatedMessage ? (
            <div className="mt-3 rounded-xl bg-[var(--color-parchment)]/80 p-3 text-sm text-[var(--color-ink)] ring-1 ring-[var(--color-line)]/70">
              {bouquet.generatedMessage}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onDec}
                className="h-8 w-8 rounded-full border border-[var(--color-line)] text-[var(--color-ink)]"
              >
                -
              </button>
              <span className="min-w-8 text-center text-sm font-medium tabular-nums text-[var(--color-ink)]">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={onInc}
                className="h-8 w-8 rounded-full border border-[var(--color-line)] text-[var(--color-ink)]"
              >
                +
              </button>
            </div>

            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-[var(--color-muted)]">
                Line total
              </p>
              <p className="font-serif text-2xl text-[var(--color-ink)]">
                {formatMoney(bouquet.totalPrice * item.quantity)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
