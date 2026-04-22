"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authedFetch } from "@/lib/authedFetch";
import { useBouquetStore } from "@/store/bouquetStore";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

type SavedDesign = {
  id: string;
  name: string;
  created_at: string;
  design_data: {
    items: BouquetCanvasItem[];
    wrapId: string | null;
    ribbonId: string | null;
    generatedMessage?: string;
    aiReasoning?: string;
    recommendations?: string[];
  };
};

export function AccountDesignsPanel() {
  const router = useRouter();
  const applySavedDesign = useBouquetStore((s) => s.applySavedDesign);
  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await authedFetch("/api/designs");
      const json = (await res.json()) as { designs?: SavedDesign[]; error?: string };
      if (!res.ok) throw new Error(json.error ?? "Failed to load designs");
      setDesigns(json.designs ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load designs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-20 animate-pulse rounded-xl bg-white/70 ring-1 ring-[var(--color-line)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>;
  }

  if (designs.length === 0) {
    return (
      <div className="rounded-xl bg-white/80 p-4 text-sm text-[var(--color-muted)] ring-1 ring-[var(--color-line)]">
        No saved designs yet. Save from the builder.
        <div className="mt-2">
          <Link className="text-[var(--color-accent)] underline" href="/builder">
            Open builder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {designs.map((design) => (
        <article key={design.id} className="rounded-xl bg-white/90 p-4 ring-1 ring-[var(--color-line)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-[var(--color-ink)]">{design.name}</p>
              <p className="text-xs text-[var(--color-muted)]">
                {new Date(design.created_at).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  applySavedDesign({
                    items: design.design_data.items ?? [],
                    wrapId: design.design_data.wrapId ?? null,
                    ribbonId: design.design_data.ribbonId ?? null,
                    generatedMessage: design.design_data.generatedMessage,
                    aiReasoning: design.design_data.aiReasoning,
                    recommendations: design.design_data.recommendations,
                  });
                  router.push("/builder");
                }}
                className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs"
              >
                Load
              </button>
              <button
                type="button"
                onClick={async () => {
                  const next = window.prompt("Rename design", design.name);
                  if (!next || next === design.name) return;
                  await authedFetch("/api/designs", {
                    method: "POST",
                    body: JSON.stringify({ action: "rename", id: design.id, name: next }),
                  });
                  await load();
                }}
                className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs"
              >
                Rename
              </button>
              <button
                type="button"
                onClick={async () => {
                  await authedFetch(`/api/designs?id=${design.id}`, { method: "DELETE" });
                  await load();
                }}
                className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

