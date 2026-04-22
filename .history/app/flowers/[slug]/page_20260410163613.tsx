import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllFlowerSlugs, getFlowerBySlug } from "@/data/products";
import AddFlowerToCartButton from "@/components/AddFlowerToCartButton";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return getAllFlowerSlugs().map((slug) => ({ slug }));
}

export default async function FlowerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const flower = getFlowerBySlug(slug);

  if (!flower || !flower.flowerDetails) {
    notFound();
  }

  const details = flower.flowerDetails;

  return (
    <main className="min-h-screen bg-[#f7f3ef] text-[#2d241f]">
      <div className="mx-auto max-w-5xl px-6 py-10 md:px-8 lg:px-10">
        <div className="grid items-start gap-8 md:grid-cols-[1.05fr_0.95fr]">
         <div className="rounded-[28px] bg-white/70 p-6 shadow-[0_10px_30px_rgba(0,0,0,0.05)] flex items-center justify-center min-h-[460px]">
            <Image
                src={flower.detailImage || flower.image}
                alt={flower.name}
                width={520}
                height={520}
                className="h-auto w-auto max-h-[520px] max-w-full object-contain"
                priority
                />
            </div>

          <div className="flex flex-col justify-center">
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9a7b6a]">
              Floral Detail
            </p>

            <h1 className="text-4xl font-light md:text-5xl">
              {flower.name}
            </h1>

            <p className="mt-6 text-base leading-7 text-[#5f5148]">
              {details.description}
            </p>

            <div className="mt-8 space-y-6">
              <DetailBlock title="Colors" items={details.colors} />
              <DetailBlock title="Origin Regions" items={details.originRegions} />
              <DetailBlock title="Symbolism" items={details.symbolism} />
              <DetailBlock title="Best For" items={details.bestUse} />
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
                <Link
                    href={`/builder?flower=${flower.id}`}
                    className="rounded-full bg-[#1f1814] px-6 py-3 text-sm text-white transition hover:opacity-90"
                >
                    Build bouquet with this flower
                </Link>

                <AddFlowerToCartButton product={flower} />

                <Link
                    href="/flowers"
                    className="rounded-full border border-[#d7cbc2] px-6 py-3 text-sm text-[#2d241f] transition hover:bg-white"
                >
                    Back
                </Link>
                </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function DetailBlock({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <section>
      <h2 className="mb-2 text-xs uppercase tracking-[0.24em] text-[#9a7b6a]">
        {title}
      </h2>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-full bg-white px-4 py-2 text-sm text-[#4d4138] shadow-sm"
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}