"use client";

import { useRouter } from "next/navigation";
import type { CatalogItem } from "@/data/products";
// عدلي هذا الاستيراد حسب اسم cart store عندك
import { useCartStore } from "@/store/cartStore";

type Props = {
  product: CatalogItem;
};

export default function AddReadyBouquetButton({ product }: Props) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      image: product.detailImage || product.image,
      price: product.price,
      type: product.category,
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