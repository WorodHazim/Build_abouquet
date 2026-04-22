import type { CartItem } from "@/store/cartStore";

export const DELIVERY_FEE = 15;

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    if (item.type === "custom-bouquet") {
      return sum + item.bouquet.totalPrice * item.quantity;
    }

    if (item.type === "ready-bouquet" || item.type === "flower") {
      return sum + item.product.price * item.quantity;
    }

    return sum;
  }, 0);
}

export function cartTotal(items: CartItem[]): number {
  const subtotal = cartSubtotal(items);
  return subtotal > 0 ? subtotal + DELIVERY_FEE : 0;
}