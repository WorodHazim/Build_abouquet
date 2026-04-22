"use client";

import Image from "next/image";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

type BouquetMiniPreviewProps = {
  items: BouquetCanvasItem[];
  wrapName?: string | null;
  ribbonName?: string | null;
};

export function BouquetMiniPreview({
  items,
  wrapName,
  ribbonName,
}: BouquetMiniPreviewProps) {
  const preview = items.slice(0, 10);
  return (
    <div className="rounded-xl bg-[var(--color-canvas)]/85 p-3 ring-1 ring-[var(--color-line)]/80">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[180px] overflow-hidden rounded-lg bg-white/55">
        <div className="absolute inset-[10%] rounded-lg border border-dashed border-[var(--color-line)]/80" />
        {preview.map((item) => (
          <div
            key={item.instanceId}
            className="absolute"
            style={{
              left: `${item.position.x}%`,
              top: `${item.position.y}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale * 0.62})`,
              zIndex: item.zIndex,
            }}
          >
            <div className="relative h-12 w-12 sm:h-14 sm:w-14">
              <Image src={item.image} alt="" fill className={`object-contain ${item.flipX ? 'scale-x-[-1]' : ''}`} sizes="56px" />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-[var(--color-muted)]">
        {items.length} stem{items.length === 1 ? "" : "s"}
        {wrapName ? ` · ${wrapName}` : ""}
        {ribbonName ? ` · ${ribbonName}` : ""}
      </p>
    </div>
  );
}

