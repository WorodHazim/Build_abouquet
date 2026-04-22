"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

import { toPng } from "html-to-image";
import { BouquetRender } from "./BouquetRender";
import type { ProductItem } from "@/data/products";

type BouquetPreviewModalProps = {
  open: boolean;
  onClose: () => void;
  items: BouquetCanvasItem[];
  wrapProduct?: ProductItem;
  holderProduct?: ProductItem;
  ribbonProduct?: ProductItem;
  arrangementMode?: "wrap" | "holder";
};

export function BouquetPreviewModal({
  open,
  onClose,
  items,
  wrapProduct,
  holderProduct,
  ribbonProduct,
  arrangementMode = "wrap",
}: BouquetPreviewModalProps) {
  const [image, setImage] = useState<string>("");
  const renderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setImage("");
      return;
    }

    let cancelled = false;

    // Small delay to ensure images have loaded in the DOM before snapshotting
    const timer = setTimeout(() => {
      if (renderRef.current) {
        toPng(renderRef.current, { cacheBust: true })
          .then((dataUrl) => {
            if (!cancelled) setImage(dataUrl);
          })
          .catch((err) => {
            console.error("Failed to generate preview image", err);
          });
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, items, arrangementMode, wrapProduct, holderProduct]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stemCount = useMemo(() => items.length, [items.length]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center bg-black/45 p-4" style={{ zIndex: 99999 }}>
      <div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted)]">
              Preview as real bouquet
            </p>
            <p className="font-serif text-2xl text-[var(--color-ink)]">
              Stylized render
            </p>
            <p className="text-xs text-[var(--color-muted)]">
              {stemCount} stems
              {wrapProduct ? ` · ${wrapProduct.name}` : ""}
              {ribbonProduct ? ` · ${ribbonProduct.name}` : ""}
              {arrangementMode === "holder" ? " · Holder" : ""}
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
              <div className="flex flex-col h-full items-center justify-center text-sm text-[var(--color-muted)]">
                <p className="z-[100] relative drop-shadow-md">Rendering preview...</p>
                {/* Hidden container for rendering */}
                <div className="absolute top-[-9999px] left-[-9999px]">
                  <BouquetRender
                    ref={renderRef}
                    items={items}
                    wrapProduct={wrapProduct}
                    holderProduct={holderProduct}
                    arrangementMode={arrangementMode}
                    interactive={false}
                    exportMode={true}
                  />
                </div>
              </div>
            ) : (
              <Image
                src={image}
                alt="Bouquet preview"
                fill
                className="object-contain"
              />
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
    </div>,
    document.body
  );
}