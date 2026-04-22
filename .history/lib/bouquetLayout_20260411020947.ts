import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { getProductById } from "@/data/products";

export type FlowerQuantity = { productId: string; quantity: number };

export function generateBouquetLayout(
  flowersWithQty: FlowerQuantity[],
  arrangementMode: "wrap" | "holder" = "wrap"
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

  // ===============================
  // 🌸 WRAP MODE SLOTS
  // ===============================
  const wrapFlowerSlots = [
    { x: 53, y: 38, scale: 1.08, rotation: 0, zIndex: 10 },
    { x: 47, y: 40, scale: 1.03, rotation: -8, zIndex: 11 },
    { x: 61, y: 40, scale: 1.03, rotation: 8, zIndex: 11 },

    { x: 46, y: 46, scale: 0.98, rotation: -6, zIndex: 12 },
    { x: 54, y: 46, scale: 0.98, rotation: 6, zIndex: 12 },

    { x: 48, y: 54, scale: 0.93, rotation: -4, zIndex: 13 },
    { x: 52, y: 54, scale: 0.93, rotation: 4, zIndex: 13 },

    { x: 50, y: 59, scale: 0.9, rotation: 0, zIndex: 15 },
  ];

  const wrapFillerSlots = [
    { x: 47, y: 40, scale: 0.78, rotation: -4, zIndex: 7 },
    { x: 53, y: 40, scale: 0.78, rotation: 4, zIndex: 7 },

    { x: 43, y: 48, scale: 0.78, rotation: -6, zIndex: 8 },
    { x: 57, y: 48, scale: 0.78, rotation: 6, zIndex: 8 },

    { x: 46, y: 56, scale: 0.78, rotation: -3, zIndex: 9 },
    { x: 54, y: 56, scale: 0.78, rotation: 3, zIndex: 9 },
  ];

  // ===============================
  // 👜 HOLDER MODE SLOTS
  // ===============================
const holderFlowerSlots = [
  // 🌹 CENTER (main focus - tallest)
  { x: 50, y: 48, scale: 0.85, rotation: 0, zIndex: 20 },

  // 🌹 BACK LEFT / RIGHT (slightly lower)
  { x: 43, y: 45, scale: 0.85, rotation: -8, zIndex: 18 },
  { x: 57, y: 45, scale: 0.85, rotation: 8, zIndex: 18 },

  // 🌸 MID LAYER
  { x: 47, y: 48, scale: 0.85, rotation: -5, zIndex: 17 },
  { x: 53, y: 48, scale: 0.85, rotation: 5, zIndex: 17 },

  // 🌸 SIDE EXTENSIONS
  { x: 38, y: 45, scale: 0.85, rotation: -12, zIndex: 15 },
  { x: 62, y: 45, scale: 0.85, rotation: 12, zIndex: 15 },

  // 🌿 FRONT (small + closer)
  { x: 45, y: 45, scale: 0.85, rotation: -6, zIndex: 14 },
  { x: 55, y: 45, scale: 0.85, rotation: 6, zIndex: 14 },
];

  const holderFillerSlots = [
    { x: 46, y: 44, scale: 0.6, rotation: -5, zIndex: 10 },
    { x: 54, y: 44, scale: 0.6, rotation: 5, zIndex: 10 },

    { x: 42, y: 52, scale: 0.58, rotation: -8, zIndex: 11 },
    { x: 58, y: 52, scale: 0.58, rotation: 8, zIndex: 11 },

    { x: 48, y: 58, scale: 0.55, rotation: -3, zIndex: 12 },
    { x: 52, y: 58, scale: 0.55, rotation: 3, zIndex: 12 },
  ];

  const flowerSlots =
    arrangementMode === "holder" ? holderFlowerSlots : wrapFlowerSlots;

  const fillerSlots =
    arrangementMode === "holder" ? holderFillerSlots : wrapFillerSlots;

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
          ? (fillerIndex % 3 - 1) * 0.25
          : (fillerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(fillerIndex / 2) % 2) * 0.25
          : (Math.floor(fillerIndex / 2) % 2) * 0.8;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const position = clampFlowerPosition(
        { x: slot.x, y: slot.y },
        slot.scale
      );

      items.push({
        instanceId: crypto.randomUUID(),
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

      fillerIndex++;
    } else {
      const baseSlot = flowerSlots[flowerIndex % flowerSlots.length];

      const offsetX =
        arrangementMode === "holder"
          ? (flowerIndex % 3 - 1) * 0.35
          : (flowerIndex % 3 - 1) * 0.8;

      const offsetY =
        arrangementMode === "holder"
          ? (Math.floor(flowerIndex / 2) % 2) * 0.35
          : (Math.floor(flowerIndex / 2) % 2) * 1.0;

      const slot = {
        ...baseSlot,
        x: baseSlot.x + offsetX,
        y: baseSlot.y + offsetY,
      };

      const position = clampFlowerPosition(
        { x: slot.x, y: slot.y },
        slot.scale
      );

      items.push({
        instanceId: crypto.randomUUID(),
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

      flowerIndex++;
    }
  }

  return items;
}

export function relayoutCanvasItems(
  canvasItems: BouquetCanvasItem[],
  arrangementMode: "wrap" | "holder"
): BouquetCanvasItem[] {
  const grouped = new Map<string, number>();

  for (const item of canvasItems) {
    grouped.set(item.productId, (grouped.get(item.productId) ?? 0) + 1);
  }

  const flowersWithQty = Array.from(grouped.entries()).map(
    ([productId, quantity]) => ({
      productId,
      quantity,
    })
  );

  return generateBouquetLayout(flowersWithQty, arrangementMode);
}