import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductItem } from "@/data/products";
import type { BouquetCanvasItem } from "@/store/bouquetStore";

export type CartBouquetItem = {
  cartItemId: string;
  createdAt: string;
  type: "custom-bouquet";
  bouquet: {
    items: BouquetCanvasItem[];
    wrap: ProductItem | null;
    holder: ProductItem | null;
    ribbon: ProductItem | null;
    arrangementMode: "wrap" | "holder";
    totalPrice: number;
    generatedMessage?: string;
    aiReasoning?: string;
    recommendations?: string[];
  };
  quantity: number;
};

export type CartReadyBouquetItem = {
  cartItemId: string;
  createdAt: string;
  type: "ready-bouquet";
  product: ProductItem;
  quantity: number;
};
export type CartFlowerItem = {
  cartItemId: string;
  createdAt: string;
  type: "flower";
  product: ProductItem;
  quantity: number;
};

export type CartItem = CartBouquetItem | CartReadyBouquetItem | CartFlowerItem;

export type Order = {
  orderId: string;
  createdAt: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  delivery: {
    recipientName: string;
    city: string;
    addressLine: string;
    extraAddress?: string;
    deliveryDate: string;
    deliveryNotes?: string;
  };
  items: CartItem[];
  pricing: {
    subtotal: number;
    deliveryFee: number;
    total: number;
  };
  paymentMethod: "demo_card" | "cash_on_delivery";
  status: "confirmed";
  includeMessageCard: boolean;
  cardMessage?: string;
  giftWrapNote?: string;
};

type CartState = {
  cartItems: CartItem[];
  lastOrder: Order | null;
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItem: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  setLastOrder: (order: Order | null) => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cartItems: [],
      lastOrder: null,

      addToCart: (item) =>
        set((s) => ({
          cartItems: [item, ...s.cartItems],
        })),

      removeFromCart: (cartItemId) =>
        set((s) => ({
          cartItems: s.cartItems.filter((c) => c.cartItemId !== cartItemId),
        })),

      updateCartItem: (cartItemId, quantity) =>
        set((s) => ({
          cartItems: s.cartItems.map((c) =>
            c.cartItemId === cartItemId
              ? { ...c, quantity: Math.max(1, Math.min(99, quantity)) }
              : c
          ),
        })),

      clearCart: () => set({ cartItems: [] }),
      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: "build-a-bouquet-cart-v1",
    }
  )
);