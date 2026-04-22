"use client";

import Image from "next/image";
import { useRef } from "react";
import { getProductById } from "@/data/products";
import { useBouquetStore } from "@/store/bouquetStore";
import { FlowerItem } from "./FlowerItem";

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
    <section
      className={`flex flex-col items-center ${className}`}
      aria-label="Bouquet canvas"
    >
      <div
        className="canvas-frame relative h-[78vh] min-h-[760px] w-full max-w-[720px] overflow-hidden rounded-2xl bg-[var(--color-canvas)] shadow-[0_28px_90px_-28px_rgba(26,23,20,0.28)] ring-1 ring-black/[0.06]"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 50% 38%, rgba(255,255,255,0.5) 0%, transparent 55%)",
          }}
        />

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
          <div
            className="pointer-events-none absolute inset-[8%] rounded-xl border border-dashed border-[var(--color-line)]/35"
            aria-hidden
          />

          {/* HOLDER MODE */}
          {isHolderMode ? (
            <>
              {/* HOLDER BACK */}
              <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
                <div className="absolute bottom-[8%] left-1/2 w-[58%] -translate-x-1/2">
                  <Image
                    src="/images/holders/just-for-you-holder-back.png"
                    alt={holderProduct.name}
                    width={620}
                    height={860}
                    className="h-auto w-full object-contain"
                    priority={false}
                  />
                </div>
              </div>

              {/* FLOWERS */}
              <div className="absolute inset-0 z-[10]">
                {canvasItems.length === 0 ? (
                  <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                    <p className="font-serif text-lg font-medium text-[var(--color-ink)]/70">
                      Your holder arrangement
                    </p>
                    <p className="max-w-[260px] text-sm leading-relaxed text-[var(--color-muted)]">
                      Choose flowers and fillers, then refine the holder
                      arrangement on the canvas.
                    </p>
                  </div>
                ) : (
                  canvasItems.map((item) => (
                    <FlowerItem
                      key={item.instanceId}
                      item={item}
                      selected={item.instanceId === selectedItemId}
                      canvasRef={canvasRef}
                    />
                  ))
                )}
              </div>

              {/* HOLDER FRONT */}
              <div className="pointer-events-none absolute inset-0 z-[20] overflow-hidden">
                <div className="absolute bottom-[8%] left-1/2 w-[58%] -translate-x-1/2">
                  <Image
                    src="/images/holders/just-for-you-holder-front.png"
                    alt={`${holderProduct.name} front`}
                    width={620}
                    height={860}
                    className="h-auto w-full object-contain"
                    priority={false}
                  />
                </div>
              </div>
            </>
          ) : wrapProduct ? (
            <>
              {/* WRAP MODE */}
              {isPinkGoldWrap ? (
                <>
                  {/* BACK WRAP */}
                  <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
                    <div className="absolute bottom-[8%] left-1/2 w-[74%] -translate-x-1/2">
                      <Image
                        src="/images/wraps/pink-wrap-back-v2.png"
                        alt="Pink Gold Wrap back"
                        width={700}
                        height={900}
                        className="h-auto w-full object-contain"
                        priority={false}
                      />
                    </div>
                  </div>

                  {/* FLOWERS */}
                  <div className="absolute inset-0 z-[10]">
                    {canvasItems.length === 0 ? (
                      <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                        <p className="font-serif text-lg font-medium text-[var(--color-ink)]/70">
                          Your bouquet
                        </p>
                        <p className="max-w-[240px] text-sm leading-relaxed text-[var(--color-muted)]">
                          Click a flower in the catalog to add stems. Drag stems
                          to arrange, then refine rotation and scale in the
                          summary panel.
                        </p>
                      </div>
                    ) : (
                      canvasItems.map((item) => (
                        <FlowerItem
                          key={item.instanceId}
                          item={item}
                          selected={item.instanceId === selectedItemId}
                          canvasRef={canvasRef}
                        />
                      ))
                    )}
                  </div>

                  {/* FRONT WRAP */}
                  <div className="pointer-events-none absolute inset-0 z-[20] overflow-hidden">
                    <div className="absolute bottom-[4%] left-1/2 w-[56%] -translate-x-1/2">
                      <Image
                        src="/images/wraps/pink-wrap-front-v2.png"
                        alt="Pink Gold Wrap front"
                        width={520}
                        height={700}
                        className="h-auto w-full object-contain"
                        priority={false}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* FALLBACK SINGLE WRAP */}
                  <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
                    <div className="absolute -bottom-[8%] left-1/2 w-[92%] -translate-x-1/2">
                      <Image
                        src={wrapProduct.image}
                        alt={wrapProduct.name}
                        width={800}
                        height={1000}
                        className="h-auto w-full object-contain"
                        priority={false}
                      />
                    </div>
                  </div>

                  <div className="absolute inset-0 z-[10]">
                    {canvasItems.length === 0 ? (
                      <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                        <p className="font-serif text-lg font-medium text-[var(--color-ink)]/70">
                          Your bouquet
                        </p>
                        <p className="max-w-[240px] text-sm leading-relaxed text-[var(--color-muted)]">
                          Click a flower in the catalog to add stems. Drag stems
                          to arrange, then refine rotation and scale in the
                          summary panel.
                        </p>
                      </div>
                    ) : (
                      canvasItems.map((item) => (
                        <FlowerItem
                          key={item.instanceId}
                          item={item}
                          selected={item.instanceId === selectedItemId}
                          canvasRef={canvasRef}
                        />
                      ))
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="absolute inset-0 z-[10]">
              {canvasItems.length === 0 ? (
                <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
                  <p className="font-serif text-lg font-medium text-[var(--color-ink)]/70">
                    Your bouquet
                  </p>
                  <p className="max-w-[240px] text-sm leading-relaxed text-[var(--color-muted)]">
                    Click a flower in the catalog to add stems. Drag stems to
                    arrange, then refine rotation and scale in the summary
                    panel.
                  </p>
                </div>
              ) : (
                canvasItems.map((item) => (
                  <FlowerItem
                    key={item.instanceId}
                    item={item}
                    selected={item.instanceId === selectedItemId}
                    canvasRef={canvasRef}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-[var(--color-muted)]">
        Canvas {CANVAS_W}×{CANVAS_H}px · {canvasItems.length} stem
        {canvasItems.length === 1 ? "" : "s"}
        {isHolderMode
          ? ` · ${holderId} holder`
          : wrapId
          ? ` · ${wrapId} wrap`
          : ""}
      </p>
    </section>
  );
}