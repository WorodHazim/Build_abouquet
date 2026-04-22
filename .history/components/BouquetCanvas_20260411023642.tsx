"use client";

import Image from "next/image";
import { useRef } from "react";
import { getProductById } from "@/data/products";
import { useBouquetStore } from "@/store/bouquetStore";
import { FlowerItem } from "./FlowerItem";
import { getRenderedBouquetItems } from "@/lib/renderLayout";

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
      <div className="relative h-[78vh] min-h-[760px] w-full max-w-[720px] overflow-hidden rounded-2xl bg-[var(--color-canvas)] shadow-xl">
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
          {/* HOLDER MODE */}
          {isHolderMode ? (
            <>
              {/* HOLDER BACK */}
              <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
                <div
                  className="absolute"
                  style={{
                    left: "50%",
                    bottom: "0px",
                    width: "74%",
                    transform: "translate(-50%, -120px)",
                  }}
                >
                  <Image
                    src="/images/holders/just-for-you-holder-back.png"
                    alt={holderProduct.name}
                    width={820}
                    height={1080}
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
                      Choose flowers and fillers, then refine the holder arrangement on
                      the canvas.
                    </p>
                  </div>
                ) : (
                  canvasItems.map((item) => (
                    <FlowerItem
                      key={item.instanceId}
                      item={{
                        ...item,
                        position: {
                          x: item.position.x,
                          y: item.position.y + 16,
                        },
                        scale: item.scale * 1,
                      }}
                      selected={item.instanceId === selectedItemId}
                      canvasRef={canvasRef}
                    />
                  ))
                )}
              </div>

              {/* HOLDER FRONT */}
              <div className="pointer-events-none absolute inset-0 z-[20] overflow-hidden">
                <div
                  className="absolute"
                  style={{
                    left: "50%",
                    bottom: "0px",
                    width: "74%",
                    transform: "translate(-50%, -120px)",
                  }}
                >
                  <Image
                    src="/images/holders/just-for-you-holder-front.png"
                    alt={`${holderProduct.name} front`}
                    width={820}
                    height={1080}
                    className="h-auto w-full object-contain"
                    priority={false}
                  />
                </div>
              </div>
            </>
          ) : wrapProduct ? (
            <>
              {isPinkGoldWrap ? (
                <>
                  <div className="absolute bottom-[8%] left-1/2 w-[74%] -translate-x-1/2 z-[1]">
                    <Image
                      src="/images/wraps/pink-wrap-back-v2.png"
                      alt="wrap back"
                      width={700}
                      height={900}
                      className="w-full h-auto object-contain"
                    />
                  </div>

                  <div className="absolute inset-0 z-[10]">
                    {canvasItems.map((item) => (
                      <FlowerItem
                        key={item.instanceId}
                        item={item}
                        selected={item.instanceId === selectedItemId}
                        canvasRef={canvasRef}
                      />
                    ))}
                  </div>

                  <div className="absolute bottom-[4%] left-1/2 w-[56%] -translate-x-1/2 z-[20]">
                    <Image
                      src="/images/wraps/pink-wrap-front-v2.png"
                      alt="wrap front"
                      width={520}
                      height={700}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute bottom-[8%] left-1/2 w-[80%] -translate-x-1/2 z-[1]">
                    <Image
                      src={wrapProduct.image}
                      alt={wrapProduct.name}
                      width={700}
                      height={900}
                      className="w-full h-auto object-contain"
                    />
                  </div>

                  <div className="absolute inset-0 z-[10]">
                    {canvasItems.map((item) => (
                      <FlowerItem
                        key={item.instanceId}
                        item={item}
                        selected={item.instanceId === selectedItemId}
                        canvasRef={canvasRef}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="absolute inset-0 z-[10]">
              {canvasItems.map((item) => (
                <FlowerItem
                  key={item.instanceId}
                  item={item}
                  selected={item.instanceId === selectedItemId}
                  canvasRef={canvasRef}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--color-muted)]">
        Canvas {CANVAS_W}×{CANVAS_H}px · {canvasItems.length} stems
      </p>
    </section>
  );
}