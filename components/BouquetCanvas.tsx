"use client";

import Image from "next/image";
import { useRef } from "react";
import { getProductById } from "@/data/products";
import { useBouquetStore } from "@/store/bouquetStore";
import { BouquetRender } from "./BouquetRender";


type BouquetCanvasProps = {
  className?: string;
};

const CANVAS_W = 820;
const CANVAS_H = 900;

export function BouquetCanvas({ className = "" }: BouquetCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const canvasItems = useBouquetStore((s) => s.canvasItems);
  const selectedItemId = useBouquetStore((s) => s.selectedItemId);
  const selectItem = useBouquetStore((s) => s.selectItem);

  const wrapId = useBouquetStore((s) => s.wrapId);
  const holderId = useBouquetStore((s) => s.holderId);
  const arrangementMode = useBouquetStore((s) => s.arrangementMode);

  const wrapProduct = wrapId ? getProductById(wrapId) : undefined;
  const holderProduct = holderId ? getProductById(holderId) : undefined;

  const isPinkGoldWrap = wrapId === "pink-wrap-gold";
  const isHolderMode = arrangementMode === "holder" && !!holderProduct;

  return (
    <section className={`flex flex-col items-center ${className}`}>
      <div className="relative isolate z-0 h-[78vh] min-h-[760px] w-full max-w-[720px] overflow-hidden rounded-2xl bg-[var(--color-canvas)] shadow-xl">
        <div
          ref={canvasRef}
          className="absolute inset-0"
          role="application"
          aria-label="Arrangement area"
          onPointerDown={(e) => {
            if (canvasItems.length === 0) return;
            const t = e.target as HTMLElement;
            if (!t.closest("[data-flower-item]")) selectItem(null);
          }}
        >
          {canvasItems.length === 0 && isHolderMode ? (
            <div className="pointer-events-none absolute inset-0 z-[10] flex h-full flex-col items-center justify-center gap-2 px-8 text-center pt-24">
              <p className="font-serif text-lg font-medium text-[var(--color-ink)]/70">
                Your holder arrangement
              </p>
              <p className="max-w-[260px] text-sm leading-relaxed text-[var(--color-muted)]">
                Choose flowers and fillers, then refine the holder arrangement on
                the canvas.
              </p>
            </div>
          ) : null}

          <BouquetRender
            items={canvasItems}
            wrapProduct={wrapProduct}
            holderProduct={holderProduct}
            arrangementMode={arrangementMode}
            interactive={true}
            selectedItemId={selectedItemId}
            canvasRef={canvasRef}
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--color-muted)]">
        Canvas {CANVAS_W}×{CANVAS_H}px · {canvasItems.length} stems
      </p>
    </section>
  );
}