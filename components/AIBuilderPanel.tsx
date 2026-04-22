"use client";

import { useMemo, useState } from "react";
import { getProductById } from "@/data/products";
import type { AIBouquetInput } from "@/lib/aiTypes";
import { runAIBouquetAgent } from "@/lib/aiAgent";
import { useBouquetStore } from "@/store/bouquetStore";

const OCCASIONS = [
  { value: "birthday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "graduation", label: "Graduation" },
  { value: "apology", label: "Apology" },
  { value: "thank you", label: "Thank you" },
  { value: "home decor", label: "Home decor" },
] as const;

const MOODS = [
  { value: "romantic", label: "Romantic" },
  { value: "elegant", label: "Elegant" },
  { value: "soft", label: "Soft" },
  { value: "cheerful", label: "Cheerful" },
  { value: "playful", label: "Playful" },
  { value: "luxury", label: "Luxury" },
] as const;

const COLOR_CHIPS = [
  "red",
  "pink",
  "white",
  "yellow",
  "purple",
  "blush",
  "ivory",
  "sage",
] as const;

const SIZES = [
  { value: "", label: "Any" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
] as const;

function formatMoney(n: number) {
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
  }).format(n);
}

export function AIBuilderPanel() {
  const [occasion, setOccasion] = useState<string>("birthday");
  const [budget, setBudget] = useState(85);
  const [mood, setMood] = useState<string>("elegant");
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [sizePreference, setSizePreference] = useState<
    "" | "small" | "medium" | "large"
  >("");
  const [surpriseLabel, setSurpriseLabel] = useState<string | null>(null);

  const aiResult = useBouquetStore((s) => s.aiResult);
  const setAiInput = useBouquetStore((s) => s.setAiInput);
  const setAiResult = useBouquetStore((s) => s.setAiResult);
  const applyAIComposition = useBouquetStore((s) => s.applyAIComposition);

  const inputPayload = useMemo((): AIBouquetInput => {
    const base: AIBouquetInput = {
      occasion,
      budget,
      mood,
      preferredColors,
    };
    if (sizePreference) base.sizePreference = sizePreference;
    return base;
  }, [occasion, budget, mood, preferredColors, sizePreference]);

  function toggleColor(c: string) {
    setPreferredColors((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  }

  function handleGenerate() {
    const input: AIBouquetInput = { ...inputPayload };
    const out = runAIBouquetAgent(input);
    setAiInput(input);
    setAiResult(out);
    applyAIComposition(out);
  }

  function handleSurpriseMe() {
    const surprises = [
      {
        label: "Playful Mix",
        occasion: "birthday",
        mood: "playful",
        preferredColors: ["yellow", "pink", "purple"],
        size: "medium" as const,
      },
      {
        label: "Romantic Chaos",
        occasion: "anniversary",
        mood: "romantic",
        preferredColors: ["red", "blush", "white"],
        size: "large" as const,
      },
      {
        label: "Golden Elegance",
        occasion: "home decor",
        mood: "luxury",
        preferredColors: ["ivory", "yellow", "white"],
        size: "small" as const,
      },
    ];
    const pick = surprises[Math.floor(Math.random() * surprises.length)];
    const nextBudget = 45 + Math.floor(Math.random() * 100);
    setOccasion(pick.occasion);
    setMood(pick.mood);
    setPreferredColors(pick.preferredColors);
    setSizePreference(pick.size);
    setBudget(nextBudget);
    setSurpriseLabel(pick.label);
    const input: AIBouquetInput = {
      occasion: pick.occasion,
      mood: pick.mood,
      budget: nextBudget,
      preferredColors: pick.preferredColors,
      sizePreference: pick.size,
    };
    const out = runAIBouquetAgent(input);
    setAiInput(input);
    setAiResult(out);
    applyAIComposition(out);
  }

  function handleClearInputs() {
    setOccasion("birthday");
    setBudget(85);
    setMood("elegant");
    setPreferredColors([]);
    setSizePreference("");
    setAiInput(null);
    setAiResult(null);
  }

  return (
    <section
      className="mt-4 rounded-2xl bg-white/90 shadow-[0_16px_48px_-20px_rgba(26,23,20,0.2)] ring-1 ring-black/[0.05] backdrop-blur-sm"
      aria-label="AI bouquet designer"
    >
      <div className="border-b border-[var(--color-line)] px-4 py-4 sm:px-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
          Atelier
        </p>
        <h2 className="mt-1 font-serif text-lg font-medium tracking-tight text-[var(--color-ink)]">
          AI bouquet designer
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
          Structured brief — the agent chooses stems, wrap, and ribbon to match
          mood and budget. No chat thread.
        </p>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Occasion
          </label>
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm outline-none focus:border-[var(--color-accent)]/50"
          >
            {OCCASIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Budget ({formatMoney(budget)})
          </label>
          <input
            type="range"
            min={25}
            max={220}
            step={5}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--color-accent)]"
          />
          <input
            type="number"
            min={15}
            value={budget}
            onChange={(e) =>
              setBudget(Math.max(15, Number(e.target.value) || 15))
            }
            className="mt-2 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm tabular-nums shadow-sm"
          />
        </div>

        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Mood
          </label>
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm outline-none focus:border-[var(--color-accent)]/50"
          >
            {MOODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Preferred colors
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLOR_CHIPS.map((c) => {
              const on = preferredColors.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleColor(c)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition-all ${
                    on
                      ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-parchment)]"
                      : "border-[var(--color-line)] bg-[var(--color-canvas)]/80 text-[var(--color-muted)] hover:border-[var(--color-accent)]/40"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Bouquet size
          </label>
          <select
            value={sizePreference}
            onChange={(e) =>
              setSizePreference(
                e.target.value as "" | "small" | "medium" | "large"
              )
            }
            className="mt-1.5 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 py-2.5 text-sm text-[var(--color-ink)] shadow-sm outline-none focus:border-[var(--color-accent)]/50"
          >
            {SIZES.map((s) => (
              <option key={s.value || "any"} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleGenerate}
            className="flex-1 rounded-xl bg-[var(--color-ink)] py-3 text-sm font-medium text-[var(--color-parchment)] transition-transform hover:opacity-95 active:scale-[0.99]"
          >
            Generate AI bouquet
          </button>
          <button
            type="button"
            onClick={handleClearInputs}
            className="rounded-xl border border-[var(--color-line)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-ink)] shadow-sm hover:bg-[var(--color-parchment)]"
          >
            Clear inputs
          </button>
        </div>
        <button
          type="button"
          onClick={handleSurpriseMe}
          className="w-full rounded-xl border border-[var(--color-accent)]/35 bg-[var(--color-canvas)]/90 px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white"
        >
          🎲 Surprise Me
        </button>
        {surpriseLabel ? (
          <p className="text-center text-xs text-[var(--color-muted)]">
            Surprise style: <span className="font-medium text-[var(--color-ink)]">{surpriseLabel}</span>
          </p>
        ) : null}
      </div>

      {aiResult ? (
        <div
          key={aiResult.totalPrice + aiResult.reasoning.slice(0, 24)}
          className="animate-fade-up border-t border-[var(--color-line)] px-4 py-4 sm:px-5"
        >
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--color-muted)]">
            Atelier summary
          </h3>
          <div className="mt-3 rounded-xl bg-[var(--color-canvas)]/90 p-4 ring-1 ring-[var(--color-line)]/80">
            <p className="text-sm leading-relaxed text-[var(--color-ink)]/90">
              {aiResult.reasoning}
            </p>
            <p className="mt-2 border-t border-[var(--color-line)]/70 pt-2 text-sm italic text-[var(--color-muted)]">
              {aiResult.story}
            </p>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <p className="font-medium text-[var(--color-ink)]">Stems</p>
            <ul className="space-y-1 text-[var(--color-muted)]">
              {aiResult.flowers.map((f) => {
                const p = getProductById(f.productId);
                return (
                  <li key={f.productId} className="flex justify-between gap-2">
                    <span>
                      {f.quantity}× {p?.name ?? f.productId}
                    </span>
                    <span className="tabular-nums">
                      {p
                        ? formatMoney(p.price * f.quantity)
                        : "—"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-between border-t border-[var(--color-line)]/70 pt-2 text-[var(--color-ink)]">
              <span>Wrap</span>
              <span>
                {aiResult.wrapId
                  ? getProductById(aiResult.wrapId)?.name ?? aiResult.wrapId
                  : "—"}
              </span>
            </div>
            <div className="flex justify-between text-[var(--color-ink)]">
              <span>Ribbon</span>
              <span>
                {aiResult.ribbonId
                  ? getProductById(aiResult.ribbonId)?.name ??
                    aiResult.ribbonId
                  : "—"}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--color-line)]/70 pt-2 font-medium text-[var(--color-ink)]">
              <span>Estimated total</span>
              <span className="tabular-nums">
                {formatMoney(aiResult.totalPrice)}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
