"use client";

import { BouquetRender } from "./BouquetRender";
import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { getProductById } from "@/data/products";

type BouquetThumbnailProps = {
  items: BouquetCanvasItem[];
  wrapId?: string | null;
  holderId?: string | null;
  arrangementMode?: "wrap" | "holder";
  scale?: number; // default 0.25 (180 / 720)
};

export function BouquetThumbnail({
  items,
  wrapId,
  holderId,
  arrangementMode = "wrap",
  scale = 0.25,
}: BouquetThumbnailProps) {
  const wrap = wrapId ? getProductById(wrapId) : undefined;
  const holder = holderId ? getProductById(holderId) : undefined;

  return (
    <div className="rounded-xl bg-[var(--color-canvas)]/85 p-3 ring-1 ring-[var(--color-line)]/80">
      <div
        className="relative mx-auto overflow-hidden rounded-lg bg-white/55"
        style={{
          width: `${720 * scale}px`,
          height: `${900 * scale}px`,
        }}
      >
        <div
          style={{ 
            position: "absolute",
            left: 0,
            top: 0,
            width: "720px",
            height: "900px",
            transformOrigin: "0 0",
            transform: `scale(${scale})` 
          }}
        >
          <BouquetRender
            exportMode
            items={items}
            wrapProduct={wrap}
            holderProduct={holder}
            arrangementMode={arrangementMode}
          />
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-[var(--color-muted)]">
        {items.length} stem{items.length === 1 ? "" : "s"}
        {wrap ? ` · ${wrap.name}` : ""}
        {holder ? ` · ${holder.name}` : ""}
      </p>
    </div>
  );
}
