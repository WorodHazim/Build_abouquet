import type { BouquetCanvasItem } from "@/store/bouquetStore";

export function getRenderedBouquetItems(
  items: BouquetCanvasItem[],
  arrangementMode: "wrap" | "holder"
): BouquetCanvasItem[] {
  if (arrangementMode !== "holder") return items;

  return items.map((item) => ({
    ...item,
    position: {
      x: item.position.x,
      y: item.position.y - 18,
    },
    scale: item.scale * 0.78,
  }));
}