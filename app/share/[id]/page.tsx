"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { BouquetThumbnail } from "@/components/BouquetThumbnail";
import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { decodeSharePayload } from "@/lib/wowFeatures";

type SharePayload = {
  items: BouquetCanvasItem[];
  wrapId: string | null;
  holderId?: string | null;
  ribbonId: string | null;
  arrangementMode?: "wrap" | "holder";
  generatedMessage?: string | null;
  aiReasoning?: string;
};

export default function SharePage() {
  const params = useParams<{ id: string }>();
  const payload = useMemo(
    () => decodeSharePayload<SharePayload>(params.id),
    [params.id]
  );

  if (!payload) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-[var(--color-muted)]">Invalid or expired bouquet link.</p>
        <Link href="/builder" className="mt-4 inline-block rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm text-[var(--color-parchment)]">
          Build Your Own
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--color-parchment)] px-4 py-10">
      <section className="mx-auto max-w-3xl rounded-2xl bg-white/90 p-6 shadow-[0_24px_64px_-24px_rgba(26,23,20,0.25)] ring-1 ring-black/[0.05]">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-muted)]">Shared Bouquet</p>
        <h1 className="mt-2 font-serif text-4xl text-[var(--color-ink)]">A bouquet crafted for you</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Social preview from Build a Bouquet.
        </p>
        <div className="mt-6 flex justify-center">
          <BouquetThumbnail
            items={payload.items ?? []}
            wrapId={payload.wrapId}
            holderId={payload.holderId}
            arrangementMode={payload.arrangementMode}
            scale={0.3}
          />
        </div>
        {payload.generatedMessage ? (
          <blockquote className="mt-5 rounded-xl bg-[var(--color-canvas)]/80 p-4 text-sm text-[var(--color-ink)]">
            {payload.generatedMessage}
          </blockquote>
        ) : null}
        {payload.aiReasoning ? (
          <p className="mt-4 text-sm text-[var(--color-muted)]">{payload.aiReasoning}</p>
        ) : null}
        <Link
          href="/builder"
          className="mt-6 inline-block rounded-full bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-[var(--color-parchment)]"
        >
          Build Your Own
        </Link>
      </section>
    </main>
  );
}

