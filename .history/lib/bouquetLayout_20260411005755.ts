import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };
export type ArrangementMode = "wrap" | "holder";

const bouquetSlots = [
  { x: 50, y: 36, scale: 1.02, rotation: 0, zIndex: 10 },
  { x: 44, y: 38, scale: 0.98, rotation: -8, zIndex: 11 },
  { x: 56, y: 38, scale: 0.98, rotation: 8, zIndex: 11 },

  { x: 46, y: 46, scale: 0.94, rotation: -6, zIndex: 12 },
  { x: 54, y: 46, scale: 0.94, rotation: 6, zIndex: 12 },

  { x: 48, y: 54, scale: 0.9, rotation: -4, zIndex: 13 },
  { x: 52, y: 54, scale: 0.9, rotation: 4, zIndex: 13 },

  { x: 50, y: 60, scale: 0.88, rotation: 0, zIndex: 15 },
];

const fillerSlots = [
  { x: 47, y: 40, scale: 0.72, rotation: -4, zIndex: 7 },
  { x: 53, y: 40, scale: 0.72, rotation: 4, zIndex: 7 },

  { x: 43, y: 48, scale: 0.72, rotation: -6, zIndex: 8 },
  { x: 57, y: 48, scale: 0.72, rotation: 6, zIndex: 8 },

  { x: 46, y: 56, scale: 0.72, rotation: -3, zIndex: 9 },
  { x: 54, y: 56, scale: 0.72, rotation: 3, zIndex: 9 },
];

/* HOLDER: أوسع، أقصر، نازل أكثر داخل الهولدر */
const holderFlowerSlots = [
  // top center
  { x: 50, y: 43, scale: 0.76, rotation: 0, zIndex: 14 },

  // upper sides
  { x: 43, y: 46, scale: 0.74, rotation: -10, zIndex: 13 },
  { x: 57, y: 46, scale: 0.74, rotation: 10, zIndex: 13 },

  // middle band
  { x: 38, y: 52, scale: 0.72, rotation: -12, zIndex: 12 },
  { x: 48, y: 50, scale: 0.72, rotation: -4, zIndex: 13 },
  { x: 52, y: 50, scale: 0.72, rotation: 4, zIndex: 13 },
  { x: 62, y: 52, scale: 0.72, rotation: 12, zIndex: 12 },

  // lower inside holder
  { x: 44, y: 58, scale: 0.68, rotation: -8, zIndex: 11 },
  { x: 56, y: 58, scale: 0.68, rotation: 8, zIndex: 11 },
];

const holderFillerSlots = [
  { x: 46, y: 50, scale: 0.56, rotation: -4, zIndex: 8 },
  { x: 54, y: 50, scale: 0.56, rotation: 4, zIndex: 8 },

  { x: 40, y: 58, scale: 0.58, rotation: -6, zIndex: 9 },
  { x: 60, y: 58, scale: 0.58, rotation: 6, zIndex: 9 },

  { x: 48, y: 64, scale: 0.54, rotation: -3, zIndex: 10 },
  { x: 52, y: 64, scale: 0.54, rotation: 3, zIndex: 10 },
];

function getSlots(mode: ArrangementMode) {
  return {
    flowerSlots: mode === "holder" ? holderFlowerSlots : bouquetSlots,
    fillerSlots: mode === "holder" ? holderFillerSlots : fillerSlots,
  };
}

export function generateBouquetLayout(
  flowersWithQty: FlowerQuantity[],
  arrangementMode: ArrangementMode = "wrap"
): BouquetCanvasItem[] {
  const items: BouquetCanvasItem[] = [];
  const expanded: { productId: string; isFiller: boolean }[] = [];

  for (const { productId, quantity } of flowersWithQty) {
    const p = getProductById(productId);
    if (!p || (p.category !== "flower" && p.category !== "filler")) continue;

    for (let i = 0; i < quantity; i++) {
      expanded.push({
        productId,
        isFiller: p.category === "filler",
      });
    }
  }

  const { flowerSlots, fillerSlots } = getSlots(arrangementMode);

  let flowerIndex = 0;
  let fillerIndex = 0;

  for (let i = 0; i < expanded.length; i++) {
    const entry = expanded[i];
    const p = getProductById(entry.productId);
    if (!p) continue;

    if (entry.isFiller) {
      const baseSlot = fillerSlots[fillerIndex % fillerSlots.length];

      const offsetX =
        arrangementMode === "holder"
          ? (fillerIndex % 3 - 1) * 0.45
          : (fillerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(fillerIndex / 2) % 2) * 0.45
          : (Math.floor(fillerIndex / 2) % 2) * 0.8;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const position = clampFlowerPosition({ x: slot.x, y: slot.y }, slot.scale);

      items.push({
        instanceId:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `filler-${entry.productId}-${Date.now()}-${i}`,
        productId: p.id,
        name: p.name,
        image: p.image,
        category: "flower",
        price: p.price,
        position,
        rotation: slot.rotation,
        scale: slot.scale,
        flipX: false,
        zIndex: slot.zIndex,
      });

      fillerIndex += 1;
    } else {
      const baseSlot = flowerSlots[flowerIndex % flowerSlots.length];

      const offsetX =
        arrangementMode === "holder"
          ? (flowerIndex % 3 - 1) * 0.55
          : (flowerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(flowerIndex / 2) % 2) * 0.55
          : (Math.floor(flowerIndex / 2) % 2) * 1.0;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const position = clampFlowerPosition({ x: slot.x, y: slot.y }, slot.scale);

      items.push({
        instanceId:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `flower-${entry.productId}-${Date.now()}-${i}`,
        productId: p.id,
        name: p.name,
        image: p.image,
        category: "flower",
        price: p.price,
        position,
        rotation: slot.rotation,
        scale: slot.scale,
        flipX: false,
        zIndex:
          slot.zIndex + Math.floor(flowerIndex / flowerSlots.length) * 10,
      });

      flowerIndex += 1;
    }
  }

  return items;
}

/* الجديد: إعادة ترتيب العناصر الموجودة عند تغيير mode */
export function relayoutCanvasItems(
  canvasItems: BouquetCanvasItem[],
  arrangementMode: ArrangementMode
): BouquetCanvasItem[] {
  const grouped = new Map<string, number>();

  for (const item of canvasItems) {
    grouped.set(item.productId, (grouped.get(item.productId) ?? 0) + 1);
  }

  const composition = Array.from(grouped.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));

  return generateBouquetLayout(composition, arrangementMode);
}