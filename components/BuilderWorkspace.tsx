"use client";

import dynamic from "next/dynamic";
import { BouquetCanvas } from "@/components/BouquetCanvas";
import { BuilderControlsPanel } from "@/components/BuilderControlsPanel";
import { CatalogPanel } from "@/components/CatalogPanel";

const AIBuilderPanel = dynamic(
  () => import("@/components/AIBuilderPanel").then((m) => m.AIBuilderPanel),
  {
    loading: () => (
      <div className="h-[280px] animate-pulse rounded-2xl bg-white/70 ring-1 ring-[var(--color-line)]" />
    ),
  }
);

export function BuilderWorkspace() {
  return (
    <div className="mx-auto flex w-full max-w-[1800px] flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8 xl:flex-row xl:items-start xl:gap-10">
      <div className="w-full shrink-0 xl:w-[280px] xl:min-w-[260px]">
        <div className="custom-scrollbar space-y-4 xl:sticky xl:top-24 xl:max-h-[calc(100vh-5.5rem)] xl:overflow-y-auto xl:pr-1">
          <CatalogPanel />
          <AIBuilderPanel />
        </div>
      </div>

      <div className="flex min-w-0 flex-[1.0] flex-col xl:items-start">
        <div className="mb-6 w-full max-w-[900px] text-center xl:text-left">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--color-ink)] sm:text-4xl">
            Bouquet builder
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-muted)]">
            Build by hand, or brief the AI atelier on the left — then refine on
            the canvas. Wrap and ribbon frame the bouquet; suggestions stay in
            the summary column.
          </p>
        </div>

        <div className="w-full">
          <BouquetCanvas />
        </div>
      </div>

      <div className="w-full shrink-0 xl:w-[300px] xl:min-w-[280px]">
        <div className="custom-scrollbar xl:sticky xl:top-24 xl:max-h-[calc(100vh-5.5rem)] xl:overflow-y-auto xl:pr-1">
          <BuilderControlsPanel />
        </div>
      </div>
    </div>
  );
}