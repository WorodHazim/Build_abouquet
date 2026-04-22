import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };

/**
 * Auto-place stems in a centered, natural bouquet fan shape.
 */
const bouquetSlots = [
  { x: 50, y: 35, scale: 1.05, rotation: 0,   zIndex: 10 },
  { x: 38, y: 40, scale: 1.0,  rotation: -15, zIndex: 11 },
  { x: 62, y: 40, scale: 1.0,  rotation: 15,  zIndex: 11 },
  { x: 30, y: 50, scale: 0.95, rotation: -25, zIndex: 12 },
  { x: 70, y: 50, scale: 0.95, rotation: 25,  zIndex: 12 },
  { x: 42, y: 55, scale: 0.9,  rotation: -10, zIndex: 15 },
  { x: 50, y: 52, scale: 0.95, rotation: 0,   zIndex: 16 },
  { x: 58, y: 55, scale: 0.9,  rotation: 10,  zIndex: 15 }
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

      const offsetX = (index % 3 - 1) * 2; // -2,0,2
      const offsetY = (Math.floor(index / 2) % 2) * 2;

      const bouquetSlots = [
      // 🌸 TOP (واسع)
      { x: 50, y: 32, scale: 1.1, rotation: 0,   zIndex: 10 },
      { x: 42, y: 34, scale: 1.05, rotation: -10, zIndex: 11 },
      { x: 58, y: 34, scale: 1.05, rotation: 10,  zIndex: 11 },

      // 🌸 MID (أضيق شوي)
      { x: 46, y: 42, scale: 1.0, rotation: -8,  zIndex: 12 },
      { x: 54, y: 42, scale: 1.0, rotation: 8,   zIndex: 12 },

      // 🌸 LOWER MID (أضيق أكثر)
      { x: 48, y: 50, scale: 0.95, rotation: -5, zIndex: 13 },
      { x: 52, y: 50, scale: 0.95, rotation: 5,  zIndex: 13 },

      // 🌸 BOTTOM (ضيق جداً داخل الربطة)
      { x: 50, y: 58, scale: 0.9, rotation: 0,   zIndex: 15 },
    ];
      const position = clampFlowerPosition(
        { x: slot.x, y: slot.y },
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
        flipX: slot.rotation < 0,
        zIndex: slot.zIndex + Math.floor(index / bouquetSlots.length) * 10,
      };

      items.push(instance);
      index += 1;
    }
  }

  return items;
}