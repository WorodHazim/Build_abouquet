import Image from "next/image";
import Link from "next/link";
import { flowers } from "@/data/products";
import AddFlowerToCartButton from "@/components/AddFlowerToCartButton";

export default function ShopFlowersPage() {
  return (
    <main className="min-h-screen bg-[#f7f3ef] text-[#2d241f]">
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-8">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[#9a7b6a]">
            Flower Shop
          </p>
          <h1 className="mt-3 text-4xl font-light md:text-5xl">
            Shop individual flowers
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5f5148]">
            Choose individual blooms for direct purchase, or explore each flower
            in more detail before building your bouquet.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {flowers.map((flower) => (
            <div
              key={flower.id}
              className="rounded-[28px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
            >
              <div className="flex min-h-[280px] items-center justify-center rounded-[22px] bg-[#f4efea] p-4">
                <Image
                  src={flower.detailImage || flower.image}
                  alt={flower.name}
                  width={320}
                  height={320}
                  className="h-auto max-h-[260px] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-5">
                <h2 className="text-2xl font-light">{flower.name}</h2>

                <p className="mt-2 text-sm leading-6 text-[#66584e] line-clamp-3">
                  {flower.flowerDetails?.description}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-base font-medium">
                    AED {flower.price.toFixed(2)}
                  </span>

                  <AddFlowerToCartButton product={flower} />
                </div>

                <div className="mt-4">
                  <Link
                    href={`/flowers/${flower.flowerDetails?.slug}`}
                    className="text-sm text-[#8b7355] underline underline-offset-4"
                  >
                    View flower details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}