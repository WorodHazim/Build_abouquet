import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };

/**
 * Main flower slots:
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
 * Filler slots:
 * softer, smaller, placed between the main flowers.
 */
const fillerSlots = [
  { x: 47, y: 40, scale: 0.78, rotation: -4, zIndex: 7 },
  { x: 53, y: 40, scale: 0.78, rotation: 4, zIndex: 7 },

  { x: 43, y: 48, scale: 0.78, rotation: -6, zIndex: 8 },
  { x: 57, y: 48, scale: 0.78, rotation: 6, zIndex: 8 },

  { x: 46, y: 56, scale: 0.78, rotation: -3, zIndex: 9 },
  { x: 54, y: 56, scale: 0.78, ro tation: 3, zIndex: 9 },
];

export function generateBouquetLayout(
  flowersWithQty: FlowerQuantity[]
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

  let flowerIndex = 0;
  let fillerIndex = 0;

  for (let i = 0; i < expanded.length; i++) {
    const entry = expanded[i];
    const p = getProductById(entry.productId);
    if (!p) continue;

    if (entry.isFiller) {
      const baseSlot = fillerSlots[fillerIndex % fillerSlots.length];

      const offsetX = (fillerIndex % 3 - 1) * 0.8;
      const offsetY = (Math.floor(fillerIndex / 2) % 2) * 0.8;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const safeX = Math.min(58, Math.max(42, slot.x));
      const safeY = Math.min(60, Math.max(34, slot.y));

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
      const baseSlot = bouquetSlots[flowerIndex % bouquetSlots.length];

      const offsetX = (flowerIndex % 3 - 1) * 0.8;
      const offsetY = (Math.floor(flowerIndex / 2) % 2) * 1.0;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const safeX = Math.min(58, Math.max(42, slot.x));
      const safeY = Math.min(62, Math.max(34, slot.y));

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
        zIndex: slot.zIndex + Math.floor(flowerIndex / bouquetSlots.length) * 10,
      };

      items.push(instance);
      flowerIndex += 1;
    }
  }

  return items;
}