import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CatalogItem } from "@/data/products";
import { getProductById } from "@/data/products";
import { clampFlowerPosition } from "@/lib/bouquetGeometry";
// import { generateBouquetLayout } from "@/lib/bouquetLayout";
import type { AIBouquetInput, AIBouquetOutput } from "@/lib/aiTypes";
import { autoArrangeBouquet } from "@/lib/wowFeatures";
import { generateBouquetLayout, relayoutCanvasItems } from "@/lib/bouquetLayout";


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

type ArrangementMode = "wrap" | "holder";

const STORE_STORAGE_KEY = "build-a-bouquet-store-v3";

const wrapBouquetSlots = [
  { x: 50, y: 35, scale: 1.05, rotation: 0, zIndex: 10 },
  { x: 38, y: 40, scale: 1.0, rotation: -15, zIndex: 11 },
  { x: 62, y: 40, scale: 1.0, rotation: 15, zIndex: 11 },
  { x: 30, y: 50, scale: 0.95, rotation: -25, zIndex: 12 },
  { x: 70, y: 50, scale: 0.95, rotation: 25, zIndex: 12 },
  { x: 42, y: 55, scale: 0.9, rotation: -10, zIndex: 15 },
  { x: 50, y: 52, scale: 0.95, rotation: 0, zIndex: 16 },
  { x: 58, y: 55, scale: 0.9, rotation: 10, zIndex: 15 },
];

const holderBouquetSlots = [
  { x: 50, y: 34, scale: 0.98, rotation: 0, zIndex: 14 },
  { x: 44, y: 38, scale: 0.95, rotation: -8, zIndex: 13 },
  { x: 56, y: 38, scale: 0.95, rotation: 8, zIndex: 13 },
  { x: 40, y: 46, scale: 0.9, rotation: -10, zIndex: 12 },
  { x: 50, y: 44, scale: 0.92, rotation: 0, zIndex: 13 },
  { x: 60, y: 46, scale: 0.9, rotation: 10, zIndex: 12 },
  { x: 45, y: 54, scale: 0.86, rotation: -6, zIndex: 11 },
  { x: 55, y: 54, scale: 0.86, rotation: 6, zIndex: 11 },
];

function computeTotal(
  canvasItems: BouquetCanvasItem[],
  wrapId: string | null,
  ribbonId: string | null,
  holderId: string | null
): number {
  const stems = canvasItems.reduce((acc, f) => acc + f.price, 0);
  const wrap = wrapId ? getProductById(wrapId) : undefined;
  const ribbon = ribbonId ? getProductById(ribbonId) : undefined;
  const holder = holderId ? getProductById(holderId) : undefined;

  return stems + (wrap?.price ?? 0) + (ribbon?.price ?? 0) + (holder?.price ?? 0);
}

function nextFlowerLayout(
  index: number,
  maxZ: number,
  arrangementMode: ArrangementMode
): Pick<BouquetCanvasItem, "position" | "rotation" | "scale" | "zIndex"> {
  const slots =
    arrangementMode === "holder" ? holderBouquetSlots : wrapBouquetSlots;

  const baseSlot = slots[index % slots.length];

  const offsetX =
    arrangementMode === "holder"
      ? (index % 3 - 1) * 1.2
      : (index % 3 - 1) * 2;

  const offsetY =
    arrangementMode === "holder"
      ? (Math.floor(index / 2) % 2) * 1.2
      : (Math.floor(index / 2) % 2) * 2;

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
  holderId: string | null;
  arrangementMode: ArrangementMode;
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
  setHolder: (item: CatalogItem | null) => void;
  clearHolder: () => void;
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
    holderId?: string | null;
    arrangementMode?: ArrangementMode;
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
      holderId: null,
      arrangementMode: "wrap",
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
          const layout = nextFlowerLayout(idx, maxZ, s.arrangementMode);
          const isFiller = item.category === "filler";

          const instance: BouquetCanvasItem = {
            instanceId:
              typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `stem-${Date.now()}-${idx}`,
            productId: item.id,
            name: item.name,
            image: item.image,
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
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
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
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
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
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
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
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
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
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
          };
        });
      },

      removeItem: (instanceId) => {
        set((s) => {
          const canvasItems = s.canvasItems.filter(
            (c) => c.instanceId !== instanceId
          );
          return {
            canvasItems,
            selectedItemId:
              s.selectedItemId === instanceId ? null : s.selectedItemId,
            totalPrice: computeTotal(
              canvasItems,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
          };
        });
      },

      selectItem: (instanceId) => set({ selectedItemId: instanceId }),

      setWrap: (item) => {
  if (item.category !== "wrap") return;

  set((s) => {
    const relaid = relayoutCanvasItems(s.canvasItems, "wrap");

    return {
      wrapId: item.id,
      holderId: null,
      arrangementMode: "wrap",
      canvasItems: relaid,
      totalPrice: computeTotal(relaid, item.id, s.ribbonId, null),
    };
  });
},

      setRibbon: (item) => {
        if (item.category !== "ribbon") return;
        set((s) => ({
          ribbonId: item.id,
          totalPrice: computeTotal(
            s.canvasItems,
            s.wrapId,
            item.id,
            s.holderId
          ),
        }));
      },

      setHolder: (item) => {
        if (!item) {
          set((s) => ({
            holderId: null,
            arrangementMode: "wrap",
            totalPrice: computeTotal(
              s.canvasItems,
              s.wrapId,
              s.ribbonId,
              null
            ),
          }));
          return;
        }

        if (item.category !== "holder") return;

        set((s) => ({
          holderId: item.id,
          wrapId: null,
          arrangementMode: "holder",
          totalPrice: computeTotal(s.canvasItems, null, s.ribbonId, item.id),
        }));
      },

      clearHolder: () => {
        set((s) => ({
          holderId: null,
          arrangementMode: "wrap",
          totalPrice: computeTotal(
            s.canvasItems,
            s.wrapId,
            s.ribbonId,
            null
          ),
        }));
      },

      calculatePrice: () => {
        const s = get();
        const total = computeTotal(
          s.canvasItems,
          s.wrapId,
          s.ribbonId,
          s.holderId
        );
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
          holderId: null,
          arrangementMode: "wrap",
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
        const composition = [...output.flowers, ...(output.fillers ?? [])];
        const arrangementMode = get().arrangementMode;
        const holderId = get().holderId;
        const wrapId = arrangementMode === "holder" ? null : output.wrapId;
        const ribbonId = output.ribbonId;

        const canvasItems = generateBouquetLayout(composition, arrangementMode);

        set({
          canvasItems,
          wrapId,
          ribbonId,
          holderId,
          arrangementMode,
          selectedItemId: null,
          totalPrice: computeTotal(canvasItems, wrapId, ribbonId, holderId),
          aiResult: output,
        });
      },

      autoArrange: () => {
        set((s) => {
          const arranged = autoArrangeBouquet(s.canvasItems);
          return {
            canvasItems: arranged,
            selectedItemId: null,
            totalPrice: computeTotal(
              arranged,
              s.wrapId,
              s.ribbonId,
              s.holderId
            ),
          };
        });
      },

      applySavedDesign: (payload) => {
        const wrapId = payload.wrapId;
        const ribbonId = payload.ribbonId;
        const holderId = payload.holderId ?? null;
        const arrangementMode = payload.arrangementMode ?? "wrap";

        const canvasItems = payload.items.map((c) => ({
          ...c,
          position: clampFlowerPosition(c.position, c.scale ?? 1),
        }));

        set({
          canvasItems,
          wrapId,
          ribbonId,
          holderId,
          arrangementMode,
          selectedItemId: null,
          totalPrice: computeTotal(canvasItems, wrapId, ribbonId, holderId),
          generatedMessage: payload.generatedMessage ?? null,
          aiResult: payload.aiReasoning
            ? {
                flowers: [],
                wrapId,
                ribbonId,
                totalPrice: computeTotal(canvasItems, wrapId, ribbonId, holderId),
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
        holderId: s.holderId,
        arrangementMode: s.arrangementMode,
        selectedItemId: s.selectedItemId,
        totalPrice: s.totalPrice,
        aiInput: s.aiInput,
        aiResult: s.aiResult,
        generatedMessage: s.generatedMessage,
      }),
    }
  )
);