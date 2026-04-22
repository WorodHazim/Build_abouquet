import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };
export type ArrangementMode = "wrap" | "holder";

/**
 * Wrap flower slots:
 * fan-shaped bouquet matching the wrap.
 */
const bouquetSlots = [
  { x: 50, y: 36, scale: 1.08, rotation: 0, zIndex: 10 },
  { x: 44, y: 38, scale: 1.03, rotation: -8, zIndex: 11 },
  { x: 56, y: 38, scale: 1.03, rotation: 8, zIndex: 11 },

  { x: 46, y: 46, scale: 0.98, rotation: -6, zIndex: 12 },
  { x: 54, y: 46, scale: 0.98, rotation: 6, zIndex: 12 },

  { x: 48, y: 54, scale: 0.93, rotation: -4, zIndex: 13 },
  { x: 52, y: 54, scale: 0.93, rotation: 4, zIndex: 13 },

  { x: 50, y: 60, scale: 0.9, rotation: 0, zIndex: 15 },
];

/**
 * Wrap filler slots:
 * softer, smaller, placed between the main flowers.
 */
const fillerSlots = [
  { x: 47, y: 40, scale: 0.78, rotation: -4, zIndex: 7 },
  { x: 53, y: 40, scale: 0.78, rotation: 4, zIndex: 7 },

  { x: 43, y: 48, scale: 0.78, rotation: -6, zIndex: 8 },
  { x: 57, y: 48, scale: 0.78, rotation: 6, zIndex: 8 },

  { x: 46, y: 56, scale: 0.78, rotation: -3, zIndex: 9 },
  { x: 54, y: 56, scale: 0.78, rotation: 3, zIndex: 9 },
];

/**
 * Holder flower slots:
 * rounder, denser, more centered around the vase/container.
 */
const holderFlowerSlots = [
  { x: 50, y: 34, scale: 0.98, rotation: 0, zIndex: 14 },

  { x: 44, y: 38, scale: 0.95, rotation: -8, zIndex: 13 },
  { x: 56, y: 38, scale: 0.95, rotation: 8, zIndex: 13 },

  { x: 40, y: 46, scale: 0.9, rotation: -10, zIndex: 12 },
  { x: 50, y: 44, scale: 0.92, rotation: 0, zIndex: 13 },
  { x: 60, y: 46, scale: 0.9, rotation: 10, zIndex: 12 },

  { x: 45, y: 54, scale: 0.86, rotation: -6, zIndex: 11 },
  { x: 55, y: 54, scale: 0.86, rotation: 6, zIndex: 11 },
];

/**
 * Holder filler slots:
 * tucked between flowers in a softer dome layout.
 */
const holderFillerSlots = [
  { x: 47, y: 42, scale: 0.7, rotation: -4, zIndex: 8 },
  { x: 53, y: 42, scale: 0.7, rotation: 4, zIndex: 8 },

  { x: 42, y: 50, scale: 0.72, rotation: -5, zIndex: 9 },
  { x: 58, y: 50, scale: 0.72, rotation: 5, zIndex: 9 },

  { x: 48, y: 58, scale: 0.7, rotation: -3, zIndex: 10 },
  { x: 52, y: 58, scale: 0.7, rotation: 3, zIndex: 10 },
];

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

  const activeFlowerSlots =
    arrangementMode === "holder" ? holderFlowerSlots : bouquetSlots;

  const activeFillerSlots =
    arrangementMode === "holder" ? holderFillerSlots : fillerSlots;

  let flowerIndex = 0;
  let fillerIndex = 0;

  for (let i = 0; i < expanded.length; i++) {
    const entry = expanded[i];
    const p = getProductById(entry.productId);
    if (!p) continue;

    if (entry.isFiller) {
      const baseSlot =
        activeFillerSlots[fillerIndex % activeFillerSlots.length];

      const offsetX =
        arrangementMode === "holder"
          ? (fillerIndex % 3 - 1) * 0.6
          : (fillerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(fillerIndex / 2) % 2) * 0.6
          : (Math.floor(fillerIndex / 2) % 2) * 0.8;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const safeX =
        arrangementMode === "holder"
          ? Math.min(60, Math.max(40, slot.x))
          : Math.min(58, Math.max(42, slot.x));

      const safeY =
        arrangementMode === "holder"
          ? Math.min(62, Math.max(32, slot.y))
          : Math.min(60, Math.max(34, slot.y));

      const position = clampFlowerPosition(
        { x: safeX, y: safeY },
        slot.scale
      );

      const instance: BouquetCanvasItem = {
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
      };

      items.push(instance);
      fillerIndex += 1;
    } else {
      const baseSlot =
        activeFlowerSlots[flowerIndex % activeFlowerSlots.length];

      const offsetX =
        arrangementMode === "holder"
          ? (flowerIndex % 3 - 1) * 0.6
          : (flowerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(flowerIndex / 2) % 2) * 0.8
          : (Math.floor(flowerIndex / 2) % 2) * 1.0;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const safeX =
        arrangementMode === "holder"
          ? Math.min(62, Math.max(38, slot.x))
          : Math.min(58, Math.max(42, slot.x));

      const safeY =
        arrangementMode === "holder"
          ? Math.min(64, Math.max(32, slot.y))
          : Math.min(62, Math.max(34, slot.y));

      const position = clampFlowerPosition(
        { x: safeX, y: safeY },
        slot.scale
      );

      const instance: BouquetCanvasItem = {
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
          slot.zIndex +
          Math.floor(flowerIndex / activeFlowerSlots.length) * 10,
      };

      items.push(instance);
      flowerIndex += 1;
    }
  }

  return items;
}