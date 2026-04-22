import Image from "next/image";
import Link from "next/link";
import { flowers } from "@/data/products";
import AddFlowerToCartButton from "@/components/AddFlowerToCartButton";

export default function FlowersPage() {
  return (
    <main className="min-h-screen bg-[#f7f3ef] text-[#2d241f]">
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-8">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[#9a7b6a]">
            Floral Collection
          </p>
          <h1 className="mt-3 text-4xl font-light md:text-5xl">
            Explore our flowers
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5f5148]">
            Discover each flower’s character, symbolism, and ideal occasions,
            then build a bouquet around the blooms you love.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {flowers.map((flower) => (
            <Link
              key={flower.id}
              href={`/flowers/${flower.flowerDetails?.slug}`}
              className="group rounded-[28px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition hover:-translate-y-1"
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

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#66584e]">
                  {flower.flowerDetails?.description}
                </p>

                <div className="mt-4 inline-flex rounded-full border border-[#d8ccc3] px-4 py-2 text-sm text-[#2d241f]">
                  View details
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}