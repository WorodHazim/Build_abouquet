"use client";

import { useRouter } from "next/navigation";
import type { CatalogItem } from "@/data/products";
import { useCartStore } from "@/store/cartStore";

type Props = {
  product: CatalogItem;
};

export default function AddReadyBouquetButton({ product }: Props) {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = () => {
    addToCart({
      cartItemId: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      type: "ready-bouquet",
      product,
      quantity: 1,
    });

    router.push("/cart");
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      className="rounded-full border border-[#d8ccc3] px-4 py-2 text-sm text-[#2d241f] transition hover:bg-white"
    >
      Add to cart
    </button>
  );
}