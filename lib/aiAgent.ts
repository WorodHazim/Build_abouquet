import { flowers, fillers, ribbons, wraps } from "@/data/products";
import type { CatalogItem } from "@/data/products";
import { getProductById } from "@/data/products";
import type { AIBouquetInput, AIBouquetOutput } from "@/lib/aiTypes";

/** Semantic colors per stem (for palette / mood matching). */
const FLOWER_PALETTE: Record<string, string[]> = {
  "rose-red": ["red"],
  "tulip-pink": ["pink"],
  "lily-white": ["white"],
  "peony-blush": ["blush", "pink"],
  "sunflower-gold": ["yellow"],
  "hydrangea-blue": ["purple", "blue"],
};

const MOOD_COLORS: Record<string, string[]> = {
  romantic: ["red", "blush", "pink", "white"],
  elegant: ["ivory", "white", "sage", "blush"],
  soft: ["blush", "white", "pink", "ivory"],
  cheerful: ["yellow", "pink", "purple"],
  playful: ["yellow", "pink", "purple", "red"],
  luxury: ["red", "ivory", "white", "blush"],
};

const OCCASION_HINTS: Record<
  string,
  { keywords: string[]; moodBoost: string[] }
> = {
  birthday: {
    keywords: ["cheerful", "colorful", "balanced"],
    moodBoost: ["cheerful", "playful"],
  },
  anniversary: {
    keywords: ["romantic", "elegant"],
    moodBoost: ["romantic", "elegant"],
  },
  apology: {
    keywords: ["soft", "calming"],
    moodBoost: ["soft", "elegant"],
  },
  graduation: {
    keywords: ["celebratory", "bold"],
    moodBoost: ["cheerful", "playful"],
  },
  "thank you": {
    keywords: ["warm", "graceful"],
    moodBoost: ["elegant", "soft"],
  },
  "home decor": {
    keywords: ["neutral", "aesthetic", "elegant"],
    moodBoost: ["elegant", "soft"],
  },
};

function normalizeOccasion(o: string): string {
  return o.trim().toLowerCase();
}

function effectiveColorPool(input: AIBouquetInput): string[] {
  const mood = input.mood.trim().toLowerCase();
  const fromMood = MOOD_COLORS[mood] ?? [
    "red",
    "pink",
    "white",
    "blush",
    "ivory",
  ];
  const preferred = input.preferredColors.map((c) => c.toLowerCase());
  if (preferred.length === 0) return fromMood;
  const intersection = preferred.filter((c) => fromMood.includes(c));
  if (intersection.length > 0) {
    return [...new Set([...intersection, ...fromMood.slice(0, 3)])];
  }
  return [...new Set([...preferred, ...fromMood])];
}

function flowerMatchesColors(productId: string, pool: string[]): boolean {
  const fc = FLOWER_PALETTE[productId] ?? [];
  return fc.some((c) => pool.includes(c));
}

function scoreFlower(
  productId: string,
  input: AIBouquetInput,
  colorPool: string[],
  occasionKey: string
): number {
  const meta = FLOWER_PALETTE[productId];
  if (!meta) return 0;

  let score = 0;
  const mood = input.mood.trim().toLowerCase();
  const hints = OCCASION_HINTS[occasionKey];

  if (hints?.moodBoost.some((m) => m === mood)) score += 2;
  if (flowerMatchesColors(productId, colorPool)) score += 4;
  else score += 0.5;

  const heroIds = ["peony-blush", "rose-red", "lily-white"];
  if (heroIds.includes(productId)) score += 1.5;
  if (productId === "sunflower-gold" && occasionKey === "graduation") score += 2;
  if (productId === "rose-red" && occasionKey === "anniversary") score += 2;
  if (productId === "hydrangea-blue" && mood === "cheerful") score += 1;

  return score;
}

function stemTarget(size?: string): { min: number; max: number } {
  const s = size?.toLowerCase();
  if (s === "small") return { min: 3, max: 5 };
  if (s === "large") return { min: 10, max: 16 };
  return { min: 6, max: 10 };
}

function chooseFinishing(
  budget: number,
  flowerProductIds: string[],
  colorPool: string[],
  mood: string
): { wrap: CatalogItem | null; ribbon: CatalogItem | null } {
  const targetRibbon = budget * 0.1;
  const targetWrap = budget * 0.2;

  const warmFlowers = flowerProductIds.some((id) =>
    ["rose-red", "sunflower-gold", "peony-blush"].includes(id)
  );
  const wantsLuxury = mood.includes("luxury") || mood.includes("elegant");

  const ribbonsSorted = [...ribbons].sort((a, b) => a.price - b.price);
  let ribbon: CatalogItem | null =
    ribbonsSorted.find((r) => r.price <= Math.max(3, targetRibbon)) ??
    ribbonsSorted[0] ??
    null;

  const wrapsSorted = [...wraps].sort((a, b) => a.price - b.price);
  let wrap: CatalogItem | null = null;

  if (wantsLuxury) {
    wrap =
      wrapsSorted.find(
        (w) => w.id === "ivory" && w.price <= Math.max(5, targetWrap + 2)
      ) ??
      wrapsSorted.find((w) => w.price <= targetWrap + 3) ??
      wrapsSorted[0] ??
      null;
  } else if (warmFlowers) {
    wrap =
      wrapsSorted.find((w) => w.id === "kraft" && w.price <= targetWrap + 3) ??
      wrapsSorted[0] ??
      null;
  } else {
    wrap =
      wrapsSorted.find((w) => w.price <= targetWrap + 3) ??
      wrapsSorted[0] ??
      null;
  }

  let spend = (wrap?.price ?? 0) + (ribbon?.price ?? 0);

  if (spend > budget) {
    wrap = wrapsSorted[0] ?? null;
    ribbon = ribbonsSorted[0] ?? null;
    spend = (wrap?.price ?? 0) + (ribbon?.price ?? 0);
  }
  if (spend > budget) {
    ribbon = null;
    spend = wrap?.price ?? 0;
  }
  if (spend > budget) {
    wrap = null;
  }

  return { wrap, ribbon };
}

function totalFlowerPrice(
  plan: { productId: string; quantity: number }[]
): number {
  let t = 0;
  for (const { productId, quantity } of plan) {
    const p = getProductById(productId);
    if (p) t += p.price * quantity;
  }
  return t;
}

function totalFillerPrice(
  plan: { productId: string; quantity: number }[]
): number {
  let t = 0;
  for (const { productId, quantity } of plan) {
    const p = getProductById(productId);
    if (p) t += p.price * quantity;
  }
  return t;
}

function planToMap(plan: { productId: string; quantity: number }[]) {
  const m = new Map<string, number>();
  for (const { productId, quantity } of plan) {
    m.set(productId, (m.get(productId) ?? 0) + quantity);
  }
  return m;
}

function mapToPlan(
  m: Map<string, number>
): { productId: string; quantity: number }[] {
  return [...m.entries()]
    .filter(([, q]) => q > 0)
    .map(([productId, quantity]) => ({ productId, quantity }));
}

function buildFlowerPlan(
  flowerBudget: number,
  input: AIBouquetInput,
  colorPool: string[],
  occasionKey: string
): { productId: string; quantity: number }[] {
  const { min, max } = stemTarget(input.sizePreference);
  const scored = flowers
    .map((f) => ({
      f,
      score: scoreFlower(f.id, input, colorPool, occasionKey),
    }))
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0 || flowerBudget < 6) return [];

  const counts = new Map<string, number>();
  let remaining = flowerBudget;
  let stems = 0;

  const addOne = (id: string): boolean => {
    const p = getProductById(id);
    if (!p || p.price > remaining) return false;
    counts.set(id, (counts.get(id) ?? 0) + 1);
    remaining -= p.price;
    stems += 1;
    return true;
  };

  const hero = scored[0]?.f;
  if (hero) addOne(hero.id);

  const rotation = scored.map((s) => s.f);
  let ri = 0;
  const maxIter = max * 8;
  let iter = 0;

  while (stems < max && remaining > 0 && iter < maxIter) {
    iter += 1;
    if (stems >= min && remaining < 6) break;

    let placed = false;
    for (let k = 0; k < rotation.length; k++) {
      const f = rotation[(ri + k) % rotation.length];
      if (addOne(f.id)) {
        placed = true;
        ri = (ri + k + 1) % rotation.length;
        break;
      }
    }

    if (!placed) {
      const cheapest = [...flowers].sort((a, b) => a.price - b.price);
      const c = cheapest.find((x) => x.price <= remaining);
      if (!c) break;
      addOne(c.id);
    }
  }

  while (stems < min && remaining > 0) {
    const cheapest = [...flowers]
      .sort((a, b) => a.price - b.price)
      .find((x) => x.price <= remaining);
    if (!cheapest || !addOne(cheapest.id)) break;
  }

  return mapToPlan(counts);
}

function buildFillerPlan(
  flowerPlan: { productId: string; quantity: number }[],
  budget: number
): { productId: string; quantity: number }[] {
  if (!Array.isArray(flowerPlan)) return [];
  if (budget < 25) return [];

  const totalStems = flowerPlan.reduce((a, p) => a + p.quantity, 0);
  if (totalStems < 4) return [];

  const filler = fillers[0];
  if (!filler) return [];

  const qty = totalStems >= 8 ? 2 : 1;

  return [
    {
      productId: filler.id,
      quantity: qty,
    },
  ];
}

function trimToBudget(
  plan: { productId: string; quantity: number }[],
  wrap: CatalogItem | null,
  ribbon: CatalogItem | null,
  budget: number
): {
  plan: { productId: string; quantity: number }[];
  wrap: CatalogItem | null;
  ribbon: CatalogItem | null;
} {
  let w = wrap;
  let r = ribbon;
  const m = planToMap(plan);

  const total = () =>
    totalFlowerPrice(mapToPlan(m)) + (w?.price ?? 0) + (r?.price ?? 0);

  while (total() > budget) {
    const entries = [...m.entries()].filter(([, q]) => q > 0);
    if (entries.length === 0) {
      if (r) {
        r = null;
        continue;
      }
      if (w) {
        w = null;
        continue;
      }
      break;
    }

    entries.sort((a, b) => {
      const pa = getProductById(a[0])?.price ?? 0;
      const pb = getProductById(b[0])?.price ?? 0;
      return pb - pa;
    });

    const [id, q] = entries[0];
    m.set(id, q - 1);
    if (m.get(id) === 0) m.delete(id);
  }

  return { plan: mapToPlan(m), wrap: w, ribbon: r };
}

function buildReasoning(
  input: AIBouquetInput,
  occasionKey: string,
  plan: { productId: string; quantity: number }[],
  fillersPlan: { productId: string; quantity: number }[],
  wrap: CatalogItem | null,
  ribbon: CatalogItem | null,
  colorPool: string[]
): string {
  const hints = OCCASION_HINTS[occasionKey];
  const lines: string[] = [];

  lines.push(
    `For ${input.occasion} with a ${input.mood} mood, the atelier aimed for ${
      hints?.keywords.join(", ") ?? "a balanced"
    } feel.`
  );

  lines.push(
    `Palette: ${colorPool.slice(0, 6).join(", ")} — blended with your preferred colors and mood direction.`
  );

  const stemLine = plan
    .map(({ productId, quantity }) => {
      const n = getProductById(productId)?.name ?? productId;
      return quantity > 1 ? `${quantity}× ${n}` : n;
    })
    .join(", ");

  lines.push(
    `Composition uses ${stemLine || "a minimal stem set"} for visual balance (hero + supporting texture).`
  );

  if (fillersPlan.length > 0) {
    const fillerLine = fillersPlan
      .map(({ productId, quantity }) => {
        const n = getProductById(productId)?.name ?? productId;
        return quantity > 1 ? `${quantity}× ${n}` : n;
      })
      .join(", ");
    lines.push(`Fillers add softness and fullness: ${fillerLine}.`);
  }

  if (wrap) {
    lines.push(
      `${wrap.name} grounds the bouquet; it complements the bloom tones without competing.`
    );
  }

  if (ribbon) {
    lines.push(
      `${ribbon.name} adds a finishing line that pairs cleanly with the wrap.`
    );
  }

  lines.push(
    `Spend targets ~70% stems / ~20% wrap / ~10% ribbon; total is kept at or below AED ${input.budget.toFixed(0)}.`
  );

  return lines.join(" ");
}

function buildStory(
  input: AIBouquetInput,
  plan: { productId: string; quantity: number }[],
  wrap: CatalogItem | null,
  ribbon: CatalogItem | null
): string {
  const dominant = plan.slice().sort((a, b) => b.quantity - a.quantity)[0];
  const dominantName = dominant
    ? getProductById(dominant.productId)?.name ?? "signature blooms"
    : "soft stems";

  const wrapName = wrap?.name ?? "a clean minimalist wrap";
  const ribbonName = ribbon?.name ?? "a subtle finish";

  return `This bouquet pairs ${dominantName.toLowerCase()} with a ${input.mood.toLowerCase()} composition, wrapped in ${wrapName.toLowerCase()} and finished with ${ribbonName.toLowerCase()} for a polished, expressive gift moment.`;
}

function buildOutputRecommendations(
  input: AIBouquetInput,
  plan: { productId: string; quantity: number }[],
  totalPrice: number,
  budget: number,
  wrap: CatalogItem | null,
  ribbon: CatalogItem | null
): string[] {
  const out: string[] = [];
  const stemCount = plan.reduce((a, p) => a + p.quantity, 0);

  if (stemCount <= 4) {
    out.push("Add one more stem for a fuller, rounder silhouette.");
  }
  if (!wrap) {
    out.push("A kraft or ivory wrap would elevate the presentation.");
  }
  if (!ribbon) {
    out.push("A blush or gold ribbon would add a refined final touch.");
  }

  const headroom = budget - totalPrice;
  if (headroom >= 8 && stemCount < 12) {
    out.push("Budget headroom allows an extra supporting bloom for depth.");
  }
  if (totalPrice > budget * 0.92 && budget > 40) {
    out.push("You're near the top of the budget — strong value density in this build.");
  }
  if (stemCount >= 8 && stemCount <= 11) {
    out.push("Medium fullness works well for desks, entry tables, and gift handoff.");
  }

  const ids = new Set(plan.map((p) => p.productId));
  if (ids.size >= 3) {
    out.push("Multiple varieties create rhythm: one focal variety plus accents.");
  }

  return out.slice(0, 5);
}

export function runAIBouquetAgent(input: AIBouquetInput): AIBouquetOutput {
  const budget = Math.max(15, Math.round(input.budget));
  const occasionKey = normalizeOccasion(input.occasion);
  const colorPool = effectiveColorPool(input);
  const mood = input.mood.trim().toLowerCase();

  const previewPlan = buildFlowerPlan(
    budget * 0.75,
    input,
    colorPool,
    occasionKey
  );
  const previewIds = previewPlan.map((p) => p.productId);

  let { wrap, ribbon } = chooseFinishing(budget, previewIds, colorPool, mood);
  const spend = (wrap?.price ?? 0) + (ribbon?.price ?? 0);
  const flowerBudget = budget - spend;

  let plan =
    flowerBudget >= 6
      ? buildFlowerPlan(flowerBudget, input, colorPool, occasionKey)
      : [];

  let trimmed = trimToBudget(plan, wrap, ribbon, budget);
  plan = trimmed.plan;
  wrap = trimmed.wrap;
  ribbon = trimmed.ribbon;

  const fillersPlan = buildFillerPlan(plan, budget);

  let flowerCost = totalFlowerPrice(plan);
  let fillersCost = totalFillerPrice(fillersPlan);
  let total = flowerCost + fillersCost + (wrap?.price ?? 0) + (ribbon?.price ?? 0);

  if (total > budget) {
    fillersPlan.length = 0;
    total = flowerCost + (wrap?.price ?? 0) + (ribbon?.price ?? 0);
  }

  if (total > budget) {
    trimmed = trimToBudget(plan, wrap, ribbon, budget);
    plan = trimmed.plan;
    wrap = trimmed.wrap;
    ribbon = trimmed.ribbon;
    flowerCost = totalFlowerPrice(plan);
    total = flowerCost + (wrap?.price ?? 0) + (ribbon?.price ?? 0);
  }

  if (plan.length === 0 && budget >= 20) {
    const cheap = [...flowers].sort((a, b) => a.price - b.price)[0];
    if (cheap) {
      plan = [{ productId: cheap.id, quantity: 1 }];
      trimmed = trimToBudget(plan, wrap, ribbon, budget);
      plan = trimmed.plan;
      wrap = trimmed.wrap;
      ribbon = trimmed.ribbon;
      flowerCost = totalFlowerPrice(plan);
      total = flowerCost + (wrap?.price ?? 0) + (ribbon?.price ?? 0);
    }
  }

  const reasoning = buildReasoning(
    input,
    occasionKey,
    plan,
    fillersPlan,
    wrap,
    ribbon,
    colorPool
  );

  const recommendations = buildOutputRecommendations(
    input,
    plan,
    total,
    input.budget,
    wrap,
    ribbon
  );

  return {
    flowers: plan,
    fillers: fillersPlan,
    wrapId: wrap?.id ?? null,
    ribbonId: ribbon?.id ?? null,
    totalPrice: Math.round(total * 100) / 100,
    reasoning,
    story: buildStory(input, plan, wrap, ribbon),
    recommendations,
  };
}