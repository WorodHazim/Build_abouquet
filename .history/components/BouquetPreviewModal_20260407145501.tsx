"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

type BouquetPreviewModalProps = {
  open: boolean;
  onClose: () => void;
  items: BouquetCanvasItem[];
  wrapName?: string | null;
  ribbonName?: string | null;
};

async function composePreview(items: BouquetCanvasItem[]): Promise<string> {
  const width = 900;
  const height = 1200;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#fffaf3");
  gradient.addColorStop(1, "#efe8dc");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(90, 120, width - 180, height - 220);
  ctx.shadowColor = "rgba(30,20,10,0.18)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;

  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
  for (const item of sorted) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("image load failed"));
      el.src = item.image;
    });
    const x = (item.position.x / 100) * (width - 180) + 90;
    const y = (item.position.y / 100) * (height - 260) + 120;
    const size = 130 * item.scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((item.rotation * Math.PI) / 180);
    if (item.flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  return canvas.toDataURL("image/png");
}

export function BouquetPreviewModal({
  open,
  onClose,
  items,
  wrapName,
  ribbonName,
}: BouquetPreviewModalProps) {
  const [image, setImage] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    composePreview(items)
      .then((url) => {
        if (!cancelled) setImage(url);
      });
    return () => {
      cancelled = true;
    };
  }, [open, items]);

  const stemCount = useMemo(() => items.length, [items.length]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted)]">
              Preview as real bouquet
            </p>
            <p className="font-serif text-2xl text-[var(--color-ink)]">Stylized render</p>
            <p className="text-xs text-[var(--color-muted)]">
              {stemCount} stems{wrapName ? ` · ${wrapName}` : ""}{ribbonName ? ` · ${ribbonName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs"
          >
            Close
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-xl bg-[var(--color-canvas)]/90 p-2 ring-1 ring-[var(--color-line)]">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-lg bg-white">
            {!image ? (
              <div className="flex h-full items-center justify-center text-sm text-[var(--color-muted)]">
                Rendering preview...
              </div>
            ) : (
              <Image src={image} alt="Bouquet preview" fill className="object-cover" />
            )}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <a
            href={image || "#"}
            download="bouquet-preview.png"
            className="rounded-xl bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-[var(--color-parchment)]"
          >
            Download image
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--color-line)] px-4 py-2.5 text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

