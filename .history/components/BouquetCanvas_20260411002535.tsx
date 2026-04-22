"use client";

import Image from "next/image";
import { useRef } from "react";
import { getProductById } from "@/data/products";
import { useBouquetStore } from "@/store/bouquetStore";
import { FlowerItem } from "./FlowerItem";

type BouquetCanvasProps = {
  className?: string;
};

export function BouquetCanvas({ className = "" }: BouquetCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);

  const canvasItems = useBouquetStore((s) => s.canvasItems);
  const selectedItemId = useBouquetStore((s) => s.selectedItemId);

  const wrapId = useBouquetStore((s) => s.wrapId);
  const holderId = useBouquetStore((s) => s.holderId);
  const arrangementMode = useBouquetStore((s) => s.arrangementMode);

  const wrapProduct = wrapId ? getProductById(wrapId) : undefined;
  const holderProduct = holderId ? getProductById(holderId) : undefined;

  const isHolderMode = arrangementMode === "holder" && !!holderProduct;

  return (
    <section className={`flex flex-col items-center ${className}`}>
      <div className="relative h-[78vh] min-h-[760px] w-full max-w-[720px] overflow-hidden rounded-2xl bg-[var(--color-canvas)] shadow-xl">

        <div ref={canvasRef} className="absolute inset-0">

          {/* ================= HOLDER MODE ================= */}
          {isHolderMode ? (
            <>
              {/* BACK */}
              <div className="absolute inset-0 z-[1] pointer-events-none">
                <div className="absolute bottom-[-18%] left-1/2 w-[72%] -translate-x-1/2">
                  <Image
                    src="/images/holders/just-for-you-holder-back.png"
                    alt="holder back"
                    width={820}
                    height={1080}
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>

              {/* FLOWERS */}
              <div className="absolute inset-0 z-[10]">
                {canvasItems.map((item) => (
                  <FlowerItem
                    key={item.instanceId}
                    item={{
                      ...item,
                      position: {
                        x: item.position.x,
                        y: item.position.y - 20,
                      },
                      scale: item.scale * 0.75,
                    }}
                    selected={item.instanceId === selectedItemId}
                    canvasRef={canvasRef}
                  />
                ))}
              </div>

              {/* FRONT */}
              <div className="absolute inset-0 z-[20] pointer-events-none">
                <div className="absolute bottom-[-18%] left-1/2 w-[72%] -translate-x-1/2">
                  <Image
                    src="/images/holders/just-for-you-holder-front.png"
                    alt="holder front"
                    width={820}
                    height={1080}
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* fallback بدون holder */}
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
        </div>
      </div>
    </section>
  );
}