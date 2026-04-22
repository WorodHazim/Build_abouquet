"use client";

import Image from "next/image";
import React, { forwardRef, useMemo } from "react";
import type { BouquetCanvasItem } from "@/store/bouquetStore";
import type { ProductItem } from "@/data/products";
import { FlowerItem } from "./FlowerItem";

type BouquetRenderProps = {
  items: BouquetCanvasItem[];
  wrapProduct?: ProductItem;
  holderProduct?: ProductItem;
  arrangementMode: "wrap" | "holder";
  /**
   * If true, renders the interactive Draggable FlowerItem components.
   * If false, renders static versions for use in previews, cart, and exports.
   */
  interactive?: boolean;
  selectedItemId?: string | null;
  canvasRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Used when interactive is false, forces a consistent inner sizing scheme for exports.
   * Uses a canonical 720px by 900px coordinate system, with CSS transforms applied.
   */
  exportMode?: boolean;
};

export const BouquetRender = forwardRef<HTMLDivElement, BouquetRenderProps>(
  (
    {
      items,
      wrapProduct,
      holderProduct,
      arrangementMode,
      interactive = false,
      selectedItemId = null,
      canvasRef,
      className = "",
      style,
      exportMode = false,
    },
    ref
  ) => {
    const isPinkGoldWrap = wrapProduct?.id === "pink-wrap-gold";
    const isHolderMode = arrangementMode === "holder" && !!holderProduct;

    // Standard desktop sizes (from FlowerItem "md" breakpoint logic)
    const flowerW = 240; 
    const flowerH = 368; 

    const renderedFlowers = useMemo(() => {
      if (interactive && canvasRef) {
        return items.map((item) => (
          <FlowerItem
            key={item.instanceId}
            item={isHolderMode ? {
              ...item,
              position: { x: item.position.x, y: item.position.y + 16 },
            } : item}
            selected={item.instanceId === selectedItemId}
            canvasRef={canvasRef}
          />
        ));
      }

      // Static render for previews / exports
      const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
      return sorted.map((item) => {
        const renderedY = isHolderMode ? item.position.y + 16 : item.position.y;
        
        return (
          <div
            key={item.instanceId}
            className="absolute touch-none select-none"
            style={{
              left: `${item.position.x}%`,
              top: `${renderedY}%`,
              zIndex: item.zIndex,
            }}
          >
            <div
              style={
                exportMode
                  ? {
                      position: "absolute",
                      width: `${flowerW}px`,
                      height: `${flowerH}px`,
                      left: "50%",
                      top: "58%",
                      transform: `translate(-50%, -58%) rotate(${item.rotation}deg) scaleX(${
                        item.flipX ? -item.scale : item.scale
                      }) scaleY(${item.scale})`,
                    }
                  : {
                      transform: `translate(-50%, -58%) rotate(${item.rotation}deg) scaleX(${
                        item.flipX ? -item.scale : item.scale
                      }) scaleY(${item.scale})`,
                    }
              }
              className={exportMode ? "" : "relative h-52 w-32 sm:h-60 sm:w-36 md:h-92 md:w-60"}
            >
              {exportMode ? (
                <img
                  src={item.image}
                  alt={item.name}
                  width={flowerW}
                  height={flowerH}
                  draggable={false}
                  className="h-full w-full pointer-events-none object-contain drop-shadow-[0_12px_24px_rgba(26,23,20,0.18)]"
                />
              ) : (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  draggable={false}
                  className="pointer-events-none object-contain drop-shadow-[0_12px_24px_rgba(26,23,20,0.18)]"
                  sizes="160px"
                  priority={false}
                />
              )}
            </div>
          </div>
        );
      });
    }, [items, isHolderMode, interactive, selectedItemId, canvasRef, exportMode]);

    return (
      <div
        ref={ref}
        className={`relative ${exportMode ? 'bg-[var(--color-canvas)] overflow-hidden' : 'w-full h-full'} ${className}`}
        style={exportMode ? { width: "720px", height: "900px", ...style } : style}
      >
        {isHolderMode && holderProduct ? (
          <>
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
                {exportMode ? (
                  <img
                    src="/images/holders/just-for-you-holder-back.png"
                    alt={holderProduct.name}
                    width={820}
                    height={1080}
                    className="h-auto w-full object-contain"
                  />
                ) : (
                  <Image
                    src="/images/holders/just-for-you-holder-back.png"
                    alt={holderProduct.name}
                    width={820}
                    height={1080}
                    className="h-auto w-full object-contain"
                    priority={false}
                  />
                )}
              </div>
            </div>

            <div className="absolute inset-0 z-[10]">{renderedFlowers}</div>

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
                {exportMode ? (
                  <img
                    src="/images/holders/just-for-you-holder-front.png"
                    alt={`${holderProduct.name} front`}
                    width={820}
                    height={1080}
                    className="h-auto w-full object-contain"
                  />
                ) : (
                  <Image
                    src="/images/holders/just-for-you-holder-front.png"
                    alt={`${holderProduct.name} front`}
                    width={820}
                    height={1080}
                    className="h-auto w-full object-contain"
                    priority={false}
                  />
                )}
              </div>
            </div>
          </>
        ) : wrapProduct ? (
          <>
            {isPinkGoldWrap ? (
              <>
                <div className="absolute bottom-[8%] left-1/2 z-[1] w-[74%] -translate-x-1/2">
                  {exportMode ? (
                    <img
                      src="/images/wraps/pink-wrap-back-v2.png"
                      alt="wrap back"
                      width={700}
                      height={900}
                      className="h-auto w-full object-contain"
                    />
                  ) : (
                    <Image
                      src="/images/wraps/pink-wrap-back-v2.png"
                      alt="wrap back"
                      width={700}
                      height={900}
                      className="h-auto w-full object-contain"
                    />
                  )}
                </div>

                <div className="absolute inset-0 z-[10]">{renderedFlowers}</div>

                <div className="absolute bottom-[4%] left-1/2 z-[20] w-[56%] -translate-x-1/2">
                  {exportMode ? (
                    <img
                      src="/images/wraps/pink-wrap-front-v2.png"
                      alt="wrap front"
                      width={520}
                      height={700}
                      className="h-auto w-full object-contain"
                    />
                  ) : (
                    <Image
                      src="/images/wraps/pink-wrap-front-v2.png"
                      alt="wrap front"
                      width={520}
                      height={700}
                      className="h-auto w-full object-contain"
                    />
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="absolute bottom-[8%] left-1/2 z-[1] w-[80%] -translate-x-1/2">
                  {exportMode ? (
                    <img
                      src={wrapProduct.image}
                      alt={wrapProduct.name}
                      width={700}
                      height={900}
                      className="h-auto w-full object-contain"
                    />
                  ) : (
                    <Image
                      src={wrapProduct.image}
                      alt={wrapProduct.name}
                      width={700}
                      height={900}
                      className="h-auto w-full object-contain"
                    />
                  )}
                </div>

                <div className="absolute inset-0 z-[10]">{renderedFlowers}</div>
              </>
            )}
          </>
        ) : (
          <div className="absolute inset-0 z-[10]">{renderedFlowers}</div>
        )}
      </div>
    );
  }
);
BouquetRender.displayName = "BouquetRender";
