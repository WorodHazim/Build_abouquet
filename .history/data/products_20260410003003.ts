export type ProductCategory = "flower" | "wrap" | "ribbon" | "filler";

export type ProductItem = {
  id: string;
  name: string;
  image: string;
  price: number;
  category: ProductCategory;
  color?: string;
  stemCount?: number;
};

export type CatalogItem = ProductItem;

export const flowers: CatalogItem[] = [
  {
    id: "rose-red",
    name: "Red Rose",
    price: 10,
    image: "/images/flowers/rose-red.png",
    category: "flower",
  },
  {
    id: "tulip-pink",
    name: "Pink Tulip",
    price: 8,
    image: "/images/flowers/tulip-pink.png",
    category: "flower",
  },
  {
    id: "lily-pink",
    name: "Pink Lily",
    price: 12,
    image: "/images/flowers/lily-pink.png",
    category: "flower",
  },
];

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


export const wraps: CatalogItem[] = [
  {
    id: "pink-wrap-gold",
    name: "Pink Gold Wrap",
    price: 9,
    image: "/images/wraps/pink-wrap-gold.png",
    category: "wrap",
  },
];

export const ribbons: CatalogItem[] = [];

export const allProducts: CatalogItem[] = [
  ...flowers,
  ...fillers,
  ...wraps,
  ...ribbons,
];

export function getProductById(id: string): CatalogItem | undefined {
  return allProducts.find((p) => p.id === id);
}