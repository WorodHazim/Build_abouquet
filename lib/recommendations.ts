import type { AIBouquetOutput, Recommendation } from "@/lib/aiTypes";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

const STEM_COLORS: Record<string, string[]> = {
  "rose-red": ["red"],
  "tulip-pink": ["pink"],
  "lily-white": ["white"],
  "peony-blush": ["blush", "pink"],
  "sunflower-gold": ["yellow"],
  "hydrangea-blue": ["purple"],
};

function stemColorSet(items: BouquetCanvasItem[]): Set<string> {
  const s = new Set<string>();
  for (const it of items) {
    for (const c of STEM_COLORS[it.productId] ?? []) s.add(c);
  }
  return s;
}

function colorsClash(colors: Set<string>): boolean {
  if (colors.size < 2) return false;
  const hasWarm = colors.has("red") || colors.has("yellow") || colors.has("pink");
  const hasCool = colors.has("purple") || colors.has("blue");
  return hasWarm && hasCool && colors.size >= 3;
}

let recSeq = 0;
function nextId(prefix: string): string {
  recSeq += 1;
  return `${prefix}-${recSeq}`;
}

export function buildLiveRecommendations(params: {
  canvasItems: BouquetCanvasItem[];
  wrapId: string | null;
  ribbonId: string | null;
  totalPrice: number;
  userBudget?: number | null;
}): Recommendation[] {
  const { canvasItems, wrapId, ribbonId, totalPrice, userBudget } = params;
  const list: Recommendation[] = [];
  const n = canvasItems.length;

  if (n === 1) {
    list.push({
      id: nextId("live"),
      text: "A single stem is striking — add one or two companions for a fuller bouquet shape.",
      type: "suggestion",
    });
  }

  if (n === 0) {
    list.push({
      id: nextId("live"),
      text: "Start from the catalog or use the AI atelier to place your first stems.",
      type: "info",
    });
  }

  if (!wrapId && n > 0) {
    list.push({
      id: nextId("live"),
      text: "Select a wrap to complete the gift presentation and anchor the palette.",
      type: "suggestion",
    });
  }

  if (!ribbonId && n > 0) {
    list.push({
      id: nextId("live"),
      text: "A ribbon adds polish — blush pairs softly; gold reads more celebratory.",
      type: "suggestion",
    });
  }

  const cs = stemColorSet(canvasItems);
  if (colorsClash(cs)) {
    list.push({
      id: nextId("live"),
      text: "Mix of warm and cool tones is bold — consider ivory or white stems to bridge the palette.",
      type: "warning",
    });
  }

  if (userBudget != null && userBudget > 0) {
    const ratio = totalPrice / userBudget;
    if (ratio >= 0.95) {
      list.push({
        id: nextId("live"),
        text: "You’re within a few dollars of your target budget — swap a premium stem if you need slack.",
        type: "warning",
      });
    }
  }

  return list;
}

export function mergeRecommendations(
  live: Recommendation[],
  aiResult: AIBouquetOutput | null
): Recommendation[] {
  const fromAi: Recommendation[] = (aiResult?.recommendations ?? []).map(
    (text, i) => ({
      id: `ai-${i}-${text.slice(0, 8)}`,
      text,
      type: "info" as const,
    })
  );
  const seen = new Set<string>();
  const out: Recommendation[] = [];
  for (const r of [...live, ...fromAi]) {
    const key = r.text.toLowerCase().slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out.slice(0, 8);
}
