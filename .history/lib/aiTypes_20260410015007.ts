export type AIBouquetInput = {
  occasion: string;
  budget: number;
  mood: string;
  preferredColors: string[];
  sizePreference?: "small" | "medium" | "large";
};

addFlower: (item) => {
  if (item.category !== "flower" && item.category !== "filler") return;

  set((s) => {
    const idx = s.canvasItems.length;
    const maxZ = s.canvasItems.reduce((m, c) => Math.max(m, c.zIndex), 9);
    const layout = nextFlowerLayout(idx, maxZ);
    const isFiller = item.category === "filler";

    const instance: BouquetCanvasItem = {
      instanceId:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `stem-${Date.now()}-${idx}`,
      productId: item.id,
      name: item.name,
      image: item.image,

      // نخليها "flower" داخل canvas item حتى ما ينكسر النظام الحالي
      category: "flower",

      price: item.price,

      position: layout.position,
      rotation: isFiller ? layout.rotation * 0.6 : layout.rotation,
      scale: isFiller ? layout.scale * 0.72 : layout.scale,
      zIndex: isFiller ? Math.max(8, layout.zIndex - 3) : layout.zIndex,
      flipX: false,
    };

    const canvasItems = [...s.canvasItems, instance];

    return {
      canvasItems,
      selectedItemId: instance.instanceId,
      totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
    };
  });
},

export type Recommendation = {
  id: string;
  text: string;
  type: "info" | "suggestion" | "warning";
};

export type MessageCardInput = {
  tone: "romantic" | "friendly" | "formal" | "warm" | "playful";
  recipientName?: string;
  note?: string;
};
