"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProductById } from "@/data/products";
import { mergeRecommendations, buildLiveRecommendations } from "@/lib/recommendations";
import { generateMessageCard } from "@/lib/messageCard";
import type { MessageCardInput } from "@/lib/aiTypes";
import { authedFetch } from "@/lib/authedFetch";
import { BouquetPreviewModal } from "@/components/BouquetPreviewModal";
import { encodeSharePayload, getBouquetBeautyScore } from "@/lib/wowFeatures";
import { useBouquetStore } from "@/store/bouquetStore";
import { useCartStore } from "@/store/cartStore";
import { useUserStore } from "@/store/userStore";

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
  }).format(n);
}

const TONES: { value: MessageCardInput["tone"]; label: string }[] = [
  { value: "romantic", label: "Romantic" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
  { value: "warm", label: "Warm" },
  { value: "playful", label: "Playful" },
];

export function BuilderControlsPanel() {
  const router = useRouter();
  const canvasItems = useBouquetStore((s) => s.canvasItems);
  const wrapId = useBouquetStore((s) => s.wrapId);
  const ribbonId = useBouquetStore((s) => s.ribbonId);
  const selectedItemId = useBouquetStore((s) => s.selectedItemId);
  const totalPrice = useBouquetStore((s) => s.totalPrice);
  const aiInput = useBouquetStore((s) => s.aiInput);
  const aiResult = useBouquetStore((s) => s.aiResult);
  const generatedMessage = useBouquetStore((s) => s.generatedMessage);
  const setGeneratedMessage = useBouquetStore((s) => s.setGeneratedMessage);
  const updateItemRotation = useBouquetStore((s) => s.updateItemRotation);
  const updateItemScale = useBouquetStore((s) => s.updateItemScale);
  const toggleItemFlip = useBouquetStore((s) => s.toggleItemFlip);
  const removeItem = useBouquetStore((s) => s.removeItem);
  const resetBouquet = useBouquetStore((s) => s.resetBouquet);
  const applySavedDesign = useBouquetStore((s) => s.applySavedDesign);
  const autoArrange = useBouquetStore((s) => s.autoArrange);
  const user = useUserStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);

  const [persistMsg, setPersistMsg] = useState<string | null>(null);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tone, setTone] = useState<MessageCardInput["tone"]>("warm");
  const [recipientName, setRecipientName] = useState("");
  const [cardNote, setCardNote] = useState("");

  const wrap = wrapId ? getProductById(wrapId) : undefined;
  const ribbon = ribbonId ? getProductById(ribbonId) : undefined;
  const arrangementMode = useBouquetStore((s) => s.arrangementMode);

  const wrapProduct = wrap;
  const ribbonProduct = ribbon;
  const stemsSubtotal = canvasItems.reduce((a, f) => a + f.price, 0);
  const wrapPrice = wrap?.price ?? 0;
  const ribbonPrice = ribbon?.price ?? 0;

  const selected = canvasItems.find((c) => c.instanceId === selectedItemId);

  const hasAnything =
    canvasItems.length > 0 || wrapId !== null || ribbonId !== null;
  const beauty = useMemo(() => getBouquetBeautyScore(canvasItems), [canvasItems]);

  const recommendations = useMemo(
    () =>
      mergeRecommendations(
        buildLiveRecommendations({
          canvasItems,
          wrapId,
          ribbonId,
          totalPrice,
          userBudget: aiInput?.budget ?? null,
        }),
        aiResult
      ),
    [canvasItems, wrapId, ribbonId, totalPrice, aiInput, aiResult]
  );

  function flash(msg: string) {
    setPersistMsg(msg);
    window.setTimeout(() => setPersistMsg(null), 2200);
  }

  function handleGenerateCard() {
    const msg = generateMessageCard({
      tone,
      recipientName: recipientName || undefined,
      note: cardNote || undefined,
    });
    setGeneratedMessage(msg);
  }

  async function handleCopyMessage() {
    if (!generatedMessage) return;
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopyMsg("Copied");
      window.setTimeout(() => setCopyMsg(null), 1800);
    } catch {
      setCopyMsg("Copy failed");
      window.setTimeout(() => setCopyMsg(null), 1800);
    }
  }

  async function handleShareBouquet() {
    if (canvasItems.length === 0) return;
    const payload = {
      items: canvasItems,
      wrapId,
      ribbonId,
      generatedMessage,
      aiReasoning: aiResult?.reasoning,
    };
    const token = encodeSharePayload(payload);
    const url = `${window.location.origin}/share/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied("Share link copied");
      window.setTimeout(() => setShareCopied(null), 2200);
    } catch {
      setShareCopied(url);
    }
  }

  function recBorder(type: string) {
    if (type === "warning") return "border-l-amber-500/90 bg-amber-50/50";
    if (type === "suggestion")
      return "border-l-[var(--color-accent)] bg-[var(--color-canvas)]/60";
    return "border-l-stone-300 bg-white/80";
  }

  return (
    <>
    <aside
      className="flex flex-col rounded-2xl bg-white/90 shadow-[0_20px_56px_-24px_rgba(26,23,20,0.22)] ring-1 ring-black/[0.05] backdrop-blur-sm"
      aria-label="Price and controls"
    >
      <div className="border-b border-[var(--color-line)] px-5 py-5">
        <h2 className="font-serif text-xl font-medium tracking-tight text-[var(--color-ink)]">
          Summary
        </h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Totals update as you edit stems, wrap, and ribbon.
        </p>
        <div className="mt-6 rounded-xl bg-[var(--color-canvas)]/90 p-4 ring-1 ring-[var(--color-line)]/80">
          <div className="flex flex-col gap-0.5" aria-live="polite">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--color-muted)]">
              Total
            </span>
            <span className="font-serif text-3xl font-medium tracking-tight text-[var(--color-ink)] tabular-nums">
              {formatMoney(totalPrice)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-white/70 px-3 py-2 ring-1 ring-[var(--color-line)]/70">
            <span className="text-xs uppercase tracking-[0.14em] text-[var(--color-muted)]">
              Bouquet Score
            </span>
            <span className="text-sm font-medium text-[var(--color-ink)]">
              {beauty.score}/100 · {beauty.label}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                autoArrange();
                flash("Auto arranged bouquet");
              }}
              className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-xs font-medium"
            >
              ✨ Auto Arrange
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-xs font-medium"
            >
              Preview as Real
            </button>
            <button
              type="button"
              onClick={handleShareBouquet}
              className="col-span-2 rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-xs font-medium"
            >
              Share Bouquet Link
            </button>
          </div>
          {shareCopied ? (
            <p className="mt-2 text-xs text-[var(--color-muted)] break-all">{shareCopied}</p>
          ) : null}
        </div>
      </div>

      <div className="custom-scrollbar flex max-h-[min(28vh,280px)] flex-col gap-3 overflow-y-auto px-5 py-4 text-sm">
        <div className="flex justify-between gap-2 border-b border-[var(--color-line)]/60 pb-3">
          <span className="text-[var(--color-muted)]">Flowers</span>
          <span className="tabular-nums text-[var(--color-ink)]">
            {canvasItems.length} stem
            {canvasItems.length === 1 ? "" : "s"} · {formatMoney(stemsSubtotal)}
          </span>
        </div>
        <div className="flex justify-between gap-2 border-b border-[var(--color-line)]/60 pb-3">
          <span className="text-[var(--color-muted)]">Wrap</span>
          <span className="text-right text-[var(--color-ink)]">
            {wrap ? (
              <>
                {wrap.name}
                <span className="ml-2 tabular-nums text-[var(--color-muted)]">
                  {formatMoney(wrapPrice)}
                </span>
              </>
            ) : (
              <span className="text-[var(--color-muted)]">None</span>
            )}
          </span>
        </div>
        <div className="flex justify-between gap-2 border-b border-[var(--color-line)]/60 pb-3">
          <span className="text-[var(--color-muted)]">Ribbon</span>
          <span className="text-right text-[var(--color-ink)]">
            {ribbon ? (
              <>
                {ribbon.name}
                <span className="ml-2 tabular-nums text-[var(--color-muted)]">
                  {formatMoney(ribbonPrice)}
                </span>
              </>
            ) : (
              <span className="text-[var(--color-muted)]">None</span>
            )}
          </span>
        </div>
        <div className="flex justify-between gap-2 pt-1 font-medium">
          <span className="text-[var(--color-ink)]">Total</span>
          <span className="tabular-nums text-[var(--color-ink)]">
            {formatMoney(totalPrice)}
          </span>
        </div>
      </div>

      <div className="border-t border-[var(--color-line)] px-5 py-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--color-muted)]">
          Suggestions
        </h3>
        <ul className="custom-scrollbar mt-3 max-h-[200px] space-y-2 overflow-y-auto">
          {recommendations.length === 0 ? (
            <li className="text-sm text-[var(--color-muted)]">
              Your bouquet looks balanced — we’ll nudge you if something shifts.
            </li>
          ) : (
            recommendations.map((r) => (
              <li
                key={r.id}
                className={`rounded-r-lg border-l-[3px] py-2 pl-3 pr-2 text-xs leading-relaxed text-[var(--color-ink)]/90 ${recBorder(r.type)}`}
              >
                {r.text}
              </li>
            ))
          )}
        </ul>
      </div>

      {selected ? (
        <div className="border-t border-[var(--color-line)] px-5 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-muted)]">
            Selected stem
          </h3>
          <p className="mt-1 font-medium text-[var(--color-ink)]">{selected.name}</p>
          <label className="mt-4 block text-xs text-[var(--color-muted)]">
            Rotation ({Math.round(selected.rotation)}°)
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={selected.rotation}
              onChange={(e) =>
                updateItemRotation(selected.instanceId, Number(e.target.value))
              }
              className="mt-2 w-full accent-[var(--color-accent)]"
            />
          </label>
          <label className="mt-4 block text-xs text-[var(--color-muted)]">
            Scale ({selected.scale.toFixed(2)}×)
            <input
              type="range"
              min={35}
              max={200}
              step={5}
              value={Math.round(selected.scale * 100)}
              onChange={(e) =>
                updateItemScale(selected.instanceId, Number(e.target.value) / 100)
              }
              className="mt-2 w-full accent-[var(--color-accent)]"
            />
          </label>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => toggleItemFlip(selected.instanceId)}
              className="flex-1 rounded-xl border border-[var(--color-line)] bg-white py-2 text-xs font-medium text-[var(--color-ink)] shadow-sm transition-colors hover:border-[var(--color-accent)]/40 hover:bg-[var(--color-parchment)]"
            >
              Flip horizontal
            </button>
            <button
              type="button"
              onClick={() => removeItem(selected.instanceId)}
              className="flex-1 rounded-xl bg-[var(--color-ink)] py-2 text-xs font-medium text-[var(--color-parchment)] shadow-sm transition-opacity hover:opacity-90"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="border-t border-[var(--color-line)] px-5 py-4">
          <p className="text-sm text-[var(--color-muted)]">
            Select a stem on the canvas to rotate, scale, or remove it.
          </p>
        </div>
      )}

      <div className="border-t border-[var(--color-line)] px-5 py-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--color-muted)]">
          Message card
        </h3>
        <p className="mt-1 text-xs text-[var(--color-muted)]">
          Generate a short note for the enclosure — rule-crafted, gift-ready.
        </p>
        <label className="mt-3 block text-[11px] text-[var(--color-muted)]">
          Tone
          <select
            value={tone}
            onChange={(e) =>
              setTone(e.target.value as MessageCardInput["tone"])
            }
            className="mt-1 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm shadow-sm"
          >
            {TONES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-2 block text-[11px] text-[var(--color-muted)]">
          Recipient name (optional)
          <input
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm shadow-sm"
            placeholder="Alex"
          />
        </label>
        <label className="mt-2 block text-[11px] text-[var(--color-muted)]">
          Short note (optional)
          <textarea
            value={cardNote}
            onChange={(e) => setCardNote(e.target.value)}
            rows={2}
            className="mt-1 w-full resize-none rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm shadow-sm"
            placeholder="Thanks for everything this year."
          />
        </label>
        <button
          type="button"
          onClick={handleGenerateCard}
          className="mt-3 w-full rounded-xl bg-[var(--color-ink)] py-2.5 text-sm font-medium text-[var(--color-parchment)] transition-opacity hover:opacity-95"
        >
          Generate card message
        </button>
        {generatedMessage ? (
          <div className="animate-fade-up mt-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-parchment)]/80 p-3">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-ink)]">
              {generatedMessage}
            </p>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="mt-2 text-xs font-medium uppercase tracking-wide text-[var(--color-accent)] hover:underline"
            >
              Copy to clipboard
            </button>
            {copyMsg ? (
              <span className="ml-2 text-xs text-[var(--color-muted)]">{copyMsg}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-auto border-t border-[var(--color-line)] px-5 py-4">
        <button
          type="button"
          onClick={() => {
            if (canvasItems.length === 0) {
              flash("Add stems before adding to cart");
              return;
            }
            addToCart({
              cartItemId:
                typeof crypto !== "undefined" && crypto.randomUUID
                  ? crypto.randomUUID()
                  : `cart-${Date.now()}`,
              createdAt: new Date().toISOString(),
              type: "custom-bouquet",
              bouquet: {
                items: canvasItems,
                wrap: wrap ?? null,
                ribbon: ribbon ?? null,
                totalPrice,
                generatedMessage: generatedMessage ?? undefined,
                aiReasoning: aiResult?.reasoning,
                recommendations: aiResult?.recommendations,
              },
              quantity: 1,
            });
            flash(
              "Bouquet added to cart"
            );
          }}
          className="mb-3 w-full rounded-xl bg-[var(--color-ink)] py-3 text-sm font-medium text-[var(--color-parchment)] transition-opacity hover:opacity-95"
        >
          Add to cart
        </button>
        <Link
          href="/cart"
          className="mb-3 block w-full rounded-xl border border-[var(--color-line)] bg-white py-3 text-center text-sm font-medium text-[var(--color-ink)] shadow-sm transition-colors hover:bg-[var(--color-parchment)]"
        >
          Open cart
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={async () => {
              if (!user) {
                router.push("/auth/login?next=/builder");
                return;
              }
              try {
                const res = await authedFetch("/api/designs", {
                  method: "POST",
                  body: JSON.stringify({
                    name: `Design ${new Date().toLocaleDateString()}`,
                    design_data: {
                      items: canvasItems,
                      wrapId,
                      ribbonId,
                      generatedMessage: generatedMessage ?? null,
                      aiReasoning: aiResult?.reasoning ?? null,
                      recommendations: aiResult?.recommendations ?? [],
                      totalPrice,
                    },
                  }),
                });
                if (!res.ok) throw new Error("Failed to save");
                flash("Design saved to account");
              } catch (error) {
                flash(error instanceof Error ? error.message : "Save failed");
              }
            }}
            className="flex-1 rounded-xl border border-[var(--color-line)] bg-white py-2.5 text-sm font-medium text-[var(--color-ink)] shadow-sm transition-colors hover:border-[var(--color-accent)]/40 hover:bg-[var(--color-parchment)]"
          >
            Save design
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!user) {
                router.push("/auth/login?next=/builder");
                return;
              }
              try {
                const res = await authedFetch("/api/designs", { method: "GET" });
                const payload = (await res.json()) as {
                  designs?: Array<{
                    id: string;
                    name: string;
                    design_data: {
                      items: typeof canvasItems;
                      wrapId: string | null;
                      ribbonId: string | null;
                      generatedMessage?: string;
                      aiReasoning?: string;
                      recommendations?: string[];
                    };
                  }>;
                };
                const design = payload.designs?.[0];
                if (!design) {
                  flash("No saved design");
                  return;
                }
                applySavedDesign({
                  items: design.design_data.items ?? [],
                  wrapId: design.design_data.wrapId ?? null,
                  ribbonId: design.design_data.ribbonId ?? null,
                  generatedMessage: design.design_data.generatedMessage,
                  aiReasoning: design.design_data.aiReasoning,
                  recommendations: design.design_data.recommendations,
                });
                flash(`Loaded: ${design.name}`);
              } catch (error) {
                flash(error instanceof Error ? error.message : "Load failed");
              }
            }}
            className="flex-1 rounded-xl border border-[var(--color-line)] bg-white py-2.5 text-sm font-medium text-[var(--color-ink)] shadow-sm transition-colors hover:border-[var(--color-accent)]/40 hover:bg-[var(--color-parchment)]"
          >
            Load design
          </button>
        </div>
        {persistMsg ? (
          <p className="mt-2 text-center text-xs text-[var(--color-muted)]">
            {persistMsg}
          </p>
        ) : null}
        <button
          type="button"
          onClick={resetBouquet}
          disabled={!hasAnything}
          className="mt-3 w-full rounded-xl border border-[var(--color-line)] bg-white py-3 text-sm font-medium text-[var(--color-ink)] shadow-sm transition-all hover:border-[var(--color-accent)]/40 hover:bg-[var(--color-parchment)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear bouquet
        </button>
      </div>
    </aside>
      <BouquetPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        items={canvasItems}
        wrapName={wrapProduct?.name ?? null}
        ribbonName={ribbonProduct?.name ?? null}
        arrangementMode={arrangementMode}
        wrapImage={wrapProduct?.image ?? null}
        holderBackImage={
          arrangementMode === "holder"
            ? "/images/holders/just-for-you-holder-back.png"
            : null
        }
        holderFrontImage={
          arrangementMode === "holder"
            ? "/images/holders/just-for-you-holder-front.png"
            : null
        }
      />
    </>
  );
}
