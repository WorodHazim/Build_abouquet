import type { CartBouquetItem } from "@/store/cartStore";

export const DELIVERY_FEE = 15;

export function cartSubtotal(items: CartBouquetItem[]): number {
  return items.reduce((sum, item) => sum + item.bouquet.totalPrice * item.quantity, 0);
}

export function cartTotal(items: CartBouquetItem[]): number {
  return cartSubtotal(items) + DELIVERY_FEE;
}

