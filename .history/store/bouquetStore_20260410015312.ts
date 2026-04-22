import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CatalogItem } from "@/data/products";
import { getProductById } from "@/data/products";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
import { generateBouquetLayout } from "@/lib/bouquetLayout";
import type { AIBouquetInput, AIBouquetOutput } from "@/lib/aiTypes";
import { autoArrangeBouquet } from "@/lib/wowFeatures";

export type BouquetCanvasItem = {
  instanceId: string;
  productId: string;
  name: string;
  image: string;
  category: "flower";
  price: number;
  position: { x: number; y: number };
  rotation: number;
  scale: number;
  zIndex: number;
  flipX?: boolean;
};

const STORE_STORAGE_KEY = "build-a-bouquet-store-v2";

function computeTotal(
  canvasItems: BouquetCanvasItem[],
  wrapId: string | null,
  ribbonId: string | null
): number {
  const stems = canvasItems.reduce((acc, f) => acc + f.price, 0);
  const wrap = wrapId ? getProductById(wrapId) : undefined;
  const ribbon = ribbonId ? getProductById(ribbonId) : undefined;
  return stems + (wrap?.price ?? 0) + (ribbon?.price ?? 0);
}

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

function nextFlowerLayout(
  index: number,
  maxZ: number
): Pick<BouquetCanvasItem, "position" | "rotation" | "scale" | "zIndex"> {
  const baseSlot = bouquetSlots[index % bouquetSlots.length];

  const offsetX = (index % 3 - 1) * 2; // -2,0,2
  const offsetY = (Math.floor(index / 2) % 2) * 2;

  const slot = {
    ...baseSlot,
    x: baseSlot.x + offsetX,
    y: baseSlot.y + offsetY,
  };

  return {
    position: clampFlowerPosition({ x: slot.x, y: slot.y }, slot.scale),
    rotation: slot.rotation,
    scale: slot.scale,
    zIndex: Math.max(slot.zIndex, maxZ + 1),
  };
}

type BouquetState = {
  canvasItems: BouquetCanvasItem[];
  wrapId: string | null;
  ribbonId: string | null;
  selectedItemId: string | null;
  totalPrice: number;
  aiInput: AIBouquetInput | null;
  aiResult: AIBouquetOutput | null;
  generatedMessage: string | null;
  addFlower: (item: CatalogItem) => void;
  updateItemPosition: (
    instanceId: string,
    position: { x: number; y: number }
  ) => void;
  updateItemRotation: (instanceId: string, rotation: number) => void;
  updateItemScale: (instanceId: string, scale: number) => void;
  toggleItemFlip: (instanceId: string) => void;
  removeItem: (instanceId: string) => void;
  selectItem: (instanceId: string | null) => void;
  setWrap: (item: CatalogItem) => void;
  setRibbon: (item: CatalogItem) => void;
  calculatePrice: () => number;
  saveDesign: () => void;
  loadDesign: () => boolean;
  resetBouquet: () => void;
  setAiInput: (input: AIBouquetInput | null) => void;
  setAiResult: (result: AIBouquetOutput | null) => void;
  setGeneratedMessage: (message: string | null) => void;
  applyAIComposition: (output: AIBouquetOutput) => void;
  autoArrange: () => void;
  applySavedDesign: (payload: {
    items: BouquetCanvasItem[];
    wrapId: string | null;
    ribbonId: string | null;
    generatedMessage?: string;
    aiReasoning?: string;
    recommendations?: string[];
  }) => void;
};

export const useBouquetStore = create<BouquetState>()(
  persist(
    (set, get) => ({
      canvasItems: [],
      wrapId: null,
      ribbonId: null,
      selectedItemId: null,
      totalPrice: 0,
      aiInput: null,
      aiResult: null,
      generatedMessage: null,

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

      updateItemPosition: (instanceId, position) => {
        set((s) => {
          const item = s.canvasItems.find((c) => c.instanceId === instanceId);
          if (!item) return s;
          const clamped = clampFlowerPosition(position, item.scale);
          const canvasItems = s.canvasItems.map((c) =>
            c.instanceId === instanceId ? { ...c, position: clamped } : c
          );
          return {
            canvasItems,
            totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
          };
        });
      },

      updateItemRotation: (instanceId, rotation) => {
        set((s) => {
          const canvasItems = s.canvasItems.map((c) =>
            c.instanceId === instanceId ? { ...c, rotation } : c
          );
          return {
            canvasItems,
            totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
          };
        });
      },

      updateItemScale: (instanceId, scale) => {
        const clampedScale = Math.min(2, Math.max(0.35, scale));
        set((s) => {
          const canvasItems = s.canvasItems.map((c) => {
            if (c.instanceId !== instanceId) return c;
            const next = { ...c, scale: clampedScale };
            next.position = clampFlowerPosition(next.position, next.scale);
            return next;
          });
          return {
            canvasItems,
            totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
          };
        });
      },

      toggleItemFlip: (instanceId) => {
        set((s) => {
          const canvasItems = s.canvasItems.map((c) =>
            c.instanceId === instanceId ? { ...c, flipX: !c.flipX } : c
          );
          return {
            canvasItems,
            totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
          };
        });
      },

      removeItem: (instanceId) => {
        set((s) => {
          const canvasItems = s.canvasItems.filter((c) => c.instanceId !== instanceId);
          return {
            canvasItems,
            selectedItemId:
              s.selectedItemId === instanceId ? null : s.selectedItemId,
            totalPrice: computeTotal(canvasItems, s.wrapId, s.ribbonId),
          };
        });
      },

      selectItem: (instanceId) => set({ selectedItemId: instanceId }),

      setWrap: (item) => {
        if (item.category !== "wrap") return;
        set((s) => ({
          wrapId: item.id,
          totalPrice: computeTotal(s.canvasItems, item.id, s.ribbonId),
        }));
      },

      setRibbon: (item) => {
        if (item.category !== "ribbon") return;
        set((s) => ({
          ribbonId: item.id,
          totalPrice: computeTotal(s.canvasItems, s.wrapId, item.id),
        }));
      },

      calculatePrice: () => {
        const s = get();
        const total = computeTotal(s.canvasItems, s.wrapId, s.ribbonId);
        set({ totalPrice: total });
        return total;
      },
      saveDesign: () => {},
      loadDesign: () => false,

      resetBouquet: () =>
        set({
          canvasItems: [],
          wrapId: null,
          ribbonId: null,
          selectedItemId: null,
          totalPrice: 0,
          aiInput: null,
          aiResult: null,
          generatedMessage: null,
        }),

      setAiInput: (input) => set({ aiInput: input }),

      setAiResult: (result) => set({ aiResult: result }),

      setGeneratedMessage: (message) => set({ generatedMessage: message }),

      applyAIComposition: (output) => {
          const composition = [
            ...output.flowers,
            ...(output.fillers ?? []),
          ];

          const canvasItems = generateBouquetLayout(composition);
          const wrapId = output.wrapId;
          const ribbonId = output.ribbonId;

          set({
            canvasItems,
            wrapId,
            ribbonId,
            selectedItemId: null,
            totalPrice: computeTotal(canvasItems, wrapId, ribbonId),
            aiResult: output,
          });
        },
      autoArrange: () => {
        set((s) => {
          const arranged = autoArrangeBouquet(s.canvasItems);
          return {
            canvasItems: arranged,
            selectedItemId: null,
            totalPrice: computeTotal(arranged, s.wrapId, s.ribbonId),
          };
        });
      },
      applySavedDesign: (payload) => {
        const wrapId = payload.wrapId;
        const ribbonId = payload.ribbonId;
        const canvasItems = payload.items.map((c) => ({
          ...c,
          position: clampFlowerPosition(c.position, c.scale ?? 1),
        }));
        set({
          canvasItems,
          wrapId,
          ribbonId,
          selectedItemId: null,
          totalPrice: computeTotal(canvasItems, wrapId, ribbonId),
          generatedMessage: payload.generatedMessage ?? null,
          aiResult: payload.aiReasoning
            ? {
                flowers: [],
                wrapId,
                ribbonId,
                totalPrice: computeTotal(canvasItems, wrapId, ribbonId),
                reasoning: payload.aiReasoning,
                story: payload.aiReasoning,
                recommendations: payload.recommendations ?? [],
              }
            : null,
        });
      },
    }),
    {
      name: STORE_STORAGE_KEY,
      partialize: (s) => ({
        canvasItems: s.canvasItems,
        wrapId: s.wrapId,
        ribbonId: s.ribbonId,
        selectedItemId: s.selectedItemId,
        totalPrice: s.totalPrice,
        aiInput: s.aiInput,
        aiResult: s.aiResult,
        generatedMessage: s.generatedMessage,
      }),
    }
  )
);
