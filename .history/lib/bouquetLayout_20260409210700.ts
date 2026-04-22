import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };

/**
 * Auto-place stems in a bouquet fan shape that matches the wrap:
 * wider at the top, tighter in the middle, narrow at the bottom.
 */
const bouquetSlots = [
  // Top row - widest
  { x: 50, y: 36, scale: 1.1, rotation: 0, zIndex: 10 },
  { x: 42, y: 38, scale: 1.05, rotation: -10, zIndex: 11 },
  { x: 58, y: 38, scale: 1.05, rotation: 10, zIndex: 11 },

  // Mid row - narrower
  { x: 46, y: 46, scale: 1.0, rotation: -8, zIndex: 12 },
  { x: 54, y: 46, scale: 1.0, rotation: 8, zIndex: 12 },

  // Lower-mid row - tighter
  { x: 48, y: 54, scale: 0.95, rotation: -5, zIndex: 13 },
  { x: 52, y: 54, scale: 0.95, rotation: 5, zIndex: 13 },

  // Bottom anchor - narrowest
  { x: 50, y: 62, scale: 0.9, rotation: 0, zIndex: 15 },
];

export function generateBouquetLayout(
  flowersWithQty: FlowerQuantity[]
): BouquetCanvasItem[] {
  const items: BouquetCanvasItem[] = [];
  let index = 0;

  for (const { productId, quantity } of flowersWithQty) {
    const p = getProductById(productId);
    if (!p || p.category !== "flower") continue;

    for (let q = 0; q < quantity; q++) {
      const baseSlot = bouquetSlots[index % bouquetSlots.length];

      // Small safe variation only, so flowers stay organic but contained
      const offsetX = (index % 3 - 1) * 1.5; // -1.5, 0, 1.5
      const offsetY = (Math.floor(index / 2) % 2) * 1.5; // 0 or 1.5

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const safeX = Math.min(60, Math.max(40, slot.x));
      const safeY = Math.min(60, Math.max(30, slot.y));

      const safeX = Math.min(60, Math.max(40, slot.x));
      const safeY = Math.min(60, Math.max(30, slot.y));

      const position = clampFlowerPosition(
        { x: safeX, y: safeY },
        slot.scale
      );

      const instance: BouquetCanvasItem = {
        instanceId:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `ai-${productId}-${Date.now()}-${index}-${q}`,
        productId: p.id,
        name: p.name,
        image: p.image,
        category: "flower",
        price: p.price,
        position,
        rotation: slot.rotation,
        scale: slot.scale,
        flipX: index % 2 === 0,
        zIndex: slot.zIndex + Math.floor(index / bouquetSlots.length) * 10,
      };

      items.push(instance);
      index += 1;
    }
  }

  return items;
}