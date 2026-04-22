import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";

type ArrangeShape = "triangle" | "circle" | "layered";

export function autoArrangeBouquet(
  items: BouquetCanvasItem[],
  shape: ArrangeShape = "triangle"
): BouquetCanvasItem[] {
  if (items.length === 0) return [];
  const arranged = items.map((item, index) => {
    const n = items.length;
    let x = 50;
    let y = 45;
    if (shape === "circle") {
      const angle = (Math.PI * 2 * index) / Math.max(1, n);
      const r = Math.min(11, 4 + n * 0.28);
      x = 50 + Math.cos(angle) * r * 0.82;
      y = 44.5 + Math.sin(angle) * r * 0.5 + (index % 2 === 0 ? -0.5 : 0.7);
    } else if (shape === "layered") {
      const row = Math.floor(index / 4);
      const col = index % 4;
      x = 44 + col * 4.8 + row * 0.45;
      y = 42.5 + row * 3.7 + (col % 2 === 0 ? -0.5 : 0.7);
    } else {
      const row = Math.floor(index / 4);
      const col = index % 4;
      const t = Math.min(1, row / Math.max(1, Math.ceil(n / 4) - 1 || 1));
      const halfWidth = 3.2 + t * 9.6;
      const colNorm = (col - 1.5) / 1.5;
      x = 50 + colNorm * halfWidth + ((index * 7) % 5 - 2) * 0.28;
      y = 52 - t * 16 + ((index * 5) % 4 - 1.5) * 0.26;
    }
    const scale = 0.9 + (index % 4) * 0.03;
    return {
      ...item,
      position: clampFlowerPosition(
        {
          x: Math.min(63, Math.max(37, x)),
          y: Math.min(56, Math.max(35, y)),
        },
        scale
      ),
      rotation: ((index * 7) % 21) - 10,
      scale,
      flipX: Math.random() > 0.5,
      zIndex: 50 + index,
    };
  });
  return arranged;
}

const COLOR_HINTS: Record<string, string> = {
  "rose-red": "warm",
  "tulip-pink": "warm",
  "lily-white": "neutral",
  "peony-blush": "warm",
  "sunflower-gold": "warm",
  "hydrangea-blue": "cool",
};

export function getBouquetBeautyScore(items: BouquetCanvasItem[]): {
  score: number;
  label: "Basic" | "Nice" | "Beautiful" | "Stunning";
} {
  if (items.length === 0) return { score: 0, label: "Basic" };
  const countScore = Math.min(30, items.length * 4);
  const names = new Set(items.map((i) => i.productId));
  const varietyScore = Math.min(25, names.size * 7);
  const left = items.filter((i) => i.position.x < 50).length;
  const right = items.length - left;
  const balanceRatio = 1 - Math.abs(left - right) / Math.max(1, items.length);
  const balanceScore = Math.round(balanceRatio * 25);
  const toneKinds = new Set(items.map((i) => COLOR_HINTS[i.productId] ?? "neutral"));
  const harmonyScore = toneKinds.size <= 2 ? 20 : 10;
  const score = Math.max(
    0,
    Math.min(100, countScore + varietyScore + balanceScore + harmonyScore)
  );
  const label =
    score >= 85 ? "Stunning" : score >= 70 ? "Beautiful" : score >= 50 ? "Nice" : "Basic";
  return { score, label };
}

export function encodeSharePayload(payload: unknown): string {
  const json = JSON.stringify(payload);
  if (typeof window !== "undefined") {
    return btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }
  return Buffer.from(json, "utf8").toString("base64url");
}

export function decodeSharePayload<T>(value: string): T | null {
  try {
    const json =
      typeof window !== "undefined"
        ? decodeURIComponent(
            escape(
              atob(value.replace(/-/g, "+").replace(/_/g, "/"))
            )
          )
        : Buffer.from(value, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

