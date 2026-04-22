"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { CatalogItem, ProductCategory } from "@/data/products";
import { flowers, fillers, holders, ribbons, wraps } from "@/data/products";
import { useBouquetStore } from "@/store/bouquetStore";

const tabs: { id: ProductCategory; label: string }[] = [
  { id: "flower", label: "Flowers" },
  { id: "filler", label: "Fillers" },
  { id: "wrap", label: "Wraps" },
  { id: "holder", label: "Holders" },
  { id: "ribbon", label: "Ribbons" },
];

function itemsForCategory(id: ProductCategory): CatalogItem[] {
  if (id === "flower") return flowers;
  if (id === "filler") return fillers;
  if (id === "wrap") return wraps;
  if (id === "holder") return holders;
  return ribbons;
}

export function CatalogPanel() {
  const [active, setActive] = useState<ProductCategory>("flower");
  const list = useMemo(() => itemsForCategory(active), [active]);

  const addFlower = useBouquetStore((s) => s.addFlower);
  const setWrap = useBouquetStore((s) => s.setWrap);
  const setRibbon = useBouquetStore((s) => s.setRibbon);
  const setHolder = useBouquetStore((s) => s.setHolder);

  const wrapId = useBouquetStore((s) => s.wrapId);
  const ribbonId = useBouquetStore((s) => s.ribbonId);
  const holderId = useBouquetStore((s) => s.holderId);

  function handleItemClick(item: CatalogItem) {
    if (item.category === "flower" || item.category === "filler") {
      addFlower(item);
    } else if (item.category === "wrap") {
      setWrap(item);
    } else if (item.category === "ribbon") {
      setRibbon(item);
    } else if (item.category === "holder") {
      setHolder(item);
    }
  }

  function isSelected(item: CatalogItem): boolean {
    if (item.category === "wrap") return wrapId === item.id;
    if (item.category === "ribbon") return ribbonId === item.id;
    if (item.category === "holder") return holderId === item.id;
    return false;
  }

  return (
    <aside
      className="flex flex-col rounded-2xl bg-white/90 shadow-[0_20px_56px_-24px_rgba(26,23,20,0.2)] ring-1 ring-black/[0.05] backdrop-blur-sm"
      aria-label="Product catalog"
    >
      <div className="border-b border-[var(--color-line)] px-4 py-4 sm:px-5">
        <h2 className="font-serif text-xl font-medium tracking-tight text-[var(--color-ink)]">
          Catalog
        </h2>

        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Click to add. Stems and fillers appear on the canvas; choose one wrap
          or one holder, plus an optional ribbon.
        </p>

        <div
          className="mt-4 flex flex-wrap gap-1 rounded-2xl bg-[var(--color-canvas)] p-1"
          role="tablist"
          aria-label="Catalog categories"
        >
          {tabs.map((t) => {
            const selected = active === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(t.id)}
                className={`rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-wider transition-all duration-300 sm:text-[12px] ${
                  selected
                    ? "bg-white text-[var(--color-ink)] shadow-sm"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="custom-scrollbar max-h-[min(52vh,520px)] space-y-2 overflow-y-auto p-3 sm:p-4">
        {list.map((item, i) => {
          const selected = isSelected(item);
          const isAddable =
            item.category === "flower" || item.category === "filler";

          return (
            <li
              key={item.id}
              className="catalog-card animate-fade-up opacity-0"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            >
              <button
                type="button"
                onClick={() => handleItemClick(item)}
                className={`group flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                  selected && !isAddable
                    ? "border-[var(--color-accent)]/50 bg-[var(--color-parchment)] shadow-md"
                    : "border-transparent bg-[var(--color-canvas)]/80 hover:border-[var(--color-line)] hover:bg-white hover:shadow-md"
                }`}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-white shadow-inner ring-1 ring-black/[0.04] sm:h-[72px] sm:w-[72px]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="72px"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--color-ink)]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-sm tabular-nums text-[var(--color-muted)]">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(item.price)}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-[var(--color-ink)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-parchment)] opacity-0 transition-opacity group-hover:opacity-100 sm:opacity-100">
                  {isAddable ? "Add" : selected ? "On" : "Set"}
                </span>
              </button>
            </li>
          );
        })}

        {list.length === 0 ? (
          <li className="rounded-xl bg-[var(--color-canvas)]/70 p-4 text-sm text-[var(--color-muted)]">
            No items in this category yet.
          </li>
        ) : null}
      </ul>
    </aside>
  );
}