import Image from "next/image";
import { readyBouquets } from "@/data/products";
import AddReadyBouquetButton from "@/components/AddReadyBouquetButton";

export default function BouquetsPage() {
  return (
    <main className="min-h-screen bg-[#f7f3ef] text-[#2d241f]">
      <div className="mx-auto max-w-6xl px-6 py-12 md:px-8">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.28em] text-[#9a7b6a]">
            Ready Bouquets
          </p>
          <h1 className="mt-3 text-4xl font-light md:text-5xl">
            Shop ready-made bouquets
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#5f5148]">
            Discover curated bouquet designs crafted for gifting, celebration,
            and elegant everyday moments.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {readyBouquets.map((bouquet) => (
            <div
              key={bouquet.id}
              className="rounded-[28px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
            >
              <div className="flex min-h-[280px] items-center justify-center rounded-[22px] bg-[#f4efea] p-4">
                <Image
                  src={bouquet.detailImage || bouquet.image}
                  alt={bouquet.name}
                  width={320}
                  height={320}
                  className="h-auto max-h-[260px] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-5">
                <h2 className="text-2xl font-light">{bouquet.name}</h2>

                <p className="mt-2 text-sm leading-6 text-[#66584e]">
                  {bouquet.readyBouquetDetails?.description}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-base font-medium">
                    ${bouquet.price.toFixed(2)}
                  </span>

                  <Link
                    href="/cart"
                    className="rounded-full border border-[#d8ccc3] px-4 py-2 text-sm text-[#2d241f] transition hover:bg-white"
                  >
                    Add to cart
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