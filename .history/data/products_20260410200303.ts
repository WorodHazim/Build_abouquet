// ================= TYPES =================

export type ProductCategory =
  | "flower"
  | "wrap"
  | "ribbon"
  | "filler"
  | "holder"
  | "ready-bouquet";

export type FlowerOccasion =
  | "birthday"
  | "anniversary"
  | "wedding"
  | "graduation"
  | "thank-you"
  | "apology"
  | "new-baby"
  | "sympathy"
  | "romantic"
  | "just-because";

export type FlowerDetails = {
  slug: string;
  description: string;
  colors: string[];
  originRegions: string[];
  symbolism: string[];
  bestUse: FlowerOccasion[];
};

export type ReadyBouquetDetails = {
  slug: string;
  description: string;
  includes: string[];
  occasions: string[];
  style: string;
};

export type ProductItem = {
  id: string;
  name: string;
  image: string; // builder image
  detailImage?: string; // prettier image for detail page
  price: number;
  category: ProductCategory;

  color?: string;
  stemCount?: number;
  flowerDetails?: FlowerDetails;
  readyBouquetDetails?: ReadyBouquetDetails;
};

export type CatalogItem = ProductItem;

// ================= FLOWERS =================

export const flowers: CatalogItem[] = [
  {
    id: "rose-red",
    name: "Red Rose",
    price: 10,
    image: "/images/flowers/rose-red.png",
    detailImage: "/images/flower-details/red-rose-detail.png",
    category: "flower",
    flowerDetails: {
      slug: "red-rose",
      description:
        "A timeless bloom known for elegance, romance, and depth. Red roses bring a refined and classic luxury feel to bouquet compositions.",
      colors: ["Red", "Deep Crimson"],
      originRegions: ["Asia", "Europe", "North America"],
      symbolism: ["Love", "Passion", "Respect", "Elegance"],
      bestUse: ["romantic", "anniversary", "birthday"],
    },
  },
  {
    id: "tulip-pink",
    name: "Pink Tulip",
    price: 8,
    image: "/images/flowers/tulip-pink.png",
    detailImage: "/images/flower-details/pink-tulip-detail.png",
    category: "flower",
    flowerDetails: {
      slug: "pink-tulip",
      description:
        "Soft and graceful, pink tulips create a delicate and modern bouquet feel. They work beautifully in playful and elegant arrangements.",
      colors: ["Pink", "Blush"],
      originRegions: ["Central Asia", "Turkey", "Europe"],
      symbolism: ["Affection", "Grace", "Joy"],
      bestUse: ["birthday", "thank-you", "just-because"],
    },
  },
  {
    id: "lily-pink",
    name: "Pink Lily",
    price: 12,
    image: "/images/flowers/lily-pink.png",
    detailImage: "/images/flower-details/pink-lily-detail.png",
    category: "flower",
    flowerDetails: {
      slug: "pink-lily",
      description:
        "Pink lilies add softness, fullness, and a premium romantic character. They bring presence and a graceful bloom shape to luxury bouquets.",
      colors: ["Pink", "Soft Rose"],
      originRegions: ["Asia", "Europe", "North America"],
      symbolism: ["Admiration", "Femininity", "Prosperity"],
      bestUse: ["birthday", "romantic", "thank-you"],
    },
  },
];

// ================= FILLERS =================

export const fillers: CatalogItem[] = [
  {
    id: "babys-breath",
    name: "Baby’s Breath",
    price: 4,
    image: "/images/fillers/babys-breath.png",
    category: "filler",
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    price: 5,
    image: "/images/fillers/eucalyptus.png",
    category: "filler",
  },
  {
    id: "lavender-filler",
    name: "Lavender Filler",
    price: 4,
    image: "/images/fillers/lavender-filler.png",
    category: "filler",
  },
];

// ================= WRAPS =================

export const wraps: CatalogItem[] = [
  {
    id: "pink-wrap-gold",
    name: "Pink Gold Wrap",
    price: 9,
    image: "/images/wraps/pink-wrap-gold.png",
    category: "wrap",
  },
];

// ================= RIBBONS =================

export const ribbons: CatalogItem[] = [];

// ================= HOLDERS (READY FOR FUTURE) =================

export const holders: CatalogItem[] = [
  // later you can add:
  // {
  //   id: "glass-vase",
  //   name: "Glass Vase",
  //   price: 25,
  //   image: "/images/holders/glass-vase.png",
  //   category: "holder",
  // }
];

// ================= READY BOUQUETS (FUTURE) =================

export const readyBouquets: CatalogItem[] = [
  {
    id: "romantic-red-bouquet",
    name: "Romantic Red Bouquet",
    price: 135,
    image: "/images/ready-bouquets/romantic-red-bouquet.png",
    detailImage: "/images/ready-bouquets/romantic-red-bouquet.png",
    category: "ready-bouquet",
    readyBouquetDetails: {
      slug: "romantic-red-bouquet",
      description:
        "A dramatic romantic arrangement with rich red blooms, elegant wrapping, and a refined premium finish.",
      includes: ["Red roses", "Soft black wrap", "Statement ribbon"],
      occasions: ["anniversary", "romantic", "just-because"],
      style: "Bold · Romantic · Luxurious",
    },
  },
  {
    id: "soft-pink-bouquet",
    name: "Soft Pink Bouquet",
    price: 125,
    image: "/images/ready-bouquets/soft-pink-bouquet.png",
    detailImage: "/images/ready-bouquets/soft-pink-bouquet.png",
    category: "ready-bouquet",
    readyBouquetDetails: {
      slug: "soft-pink-bouquet",
      description:
        "A delicate bouquet with soft pink tones, graceful texture, and a feminine modern feel.",
      includes: ["Pink tulips", "Pink lilies", "Blush wrap"],
      occasions: ["birthday", "thank-you", "new-baby"],
      style: "Soft · Feminine · Elegant",
    },
  },
];

// ================= ALL PRODUCTS =================

export const allProducts: CatalogItem[] = [
  ...flowers,
  ...fillers,
  ...wraps,
  ...ribbons,
  ...holders,
  ...readyBouquets,
];

// ================= HELPERS =================

export function getProductById(id: string): CatalogItem | undefined {
  return allProducts.find((p) => p.id === id);
}

export function getFlowerBySlug(slug: string): CatalogItem | undefined {
  return flowers.find((f) => f.flowerDetails?.slug === slug);
}

export function getAllFlowerSlugs(): string[] {
  return flowers
    .map((f) => f.flowerDetails?.slug)
    .filter((slug): slug is string => Boolean(slug));
}
export const holders: CatalogItem[] = [
  {
    id: "just-for-you-holder",
    name: "Just For You Holder",
    price: 18,
    image: "/images/holders/just-for-you-holder-back.png",
    detailImage: "/images/holders/just-for-you-holder-back.png",
    category: "holder",
  },
];