import { queryOptions, useQuery } from "@tanstack/react-query";
import { catalogProducts, shopInfo } from "./store.functions";
import hero from "@/assets/hero.jpg.asset.json";
import ring from "@/assets/ring.jpg.asset.json";
import necklace from "@/assets/necklace.jpg.asset.json";
import bracelet from "@/assets/bracelet.jpg.asset.json";
import earrings from "@/assets/earrings.jpg.asset.json";
import baby from "@/assets/baby.jpg.asset.json";
import men from "@/assets/men.jpg.asset.json";
import bridal from "@/assets/bridal.jpg.asset.json";
import logo from "@/assets/rita-yazbeck-logo.png.asset.json";

export const images = {
  hero: hero.url,
  ring: ring.url,
  necklace: necklace.url,
  bracelet: bracelet.url,
  earrings: earrings.url,
  baby: baby.url,
  men: men.url,
  bridal: bridal.url,
  logo: logo.url,
};

export type Category = string;
export const categoryIds = ["women", "men", "kids", "bridal", "collections"] as const;

export type ShopCategory = {
  id: Category;
  label: string;
  image: string;
  blurb: string;
  subs: string[];
};
export const categories: ShopCategory[] = [
  {
    id: "women",
    label: "Women",
    image: "/editorial/necklaces.webp",
    blurb: "Necklaces, earrings, bracelets and rings",
    subs: [
      "Rings",
      "Earrings",
      "Bracelets",
      "Necklaces",
      "Pendants",
      "Bangles",
      "Anklets",
      "Chains",
      "Charms",
      "Brooches",
      "Matching Sets",
      "Personalized Jewellery",
      "Diamond Jewellery",
      "Everyday Jewellery",
      "Luxury Jewellery",
    ],
  },
  {
    id: "men",
    label: "Men",
    image: "/products/heritage-signet.webp",
    blurb: "Signet rings, chains and bracelets",
    subs: [
      "Rings",
      "Wedding Bands",
      "Bracelets",
      "Chains",
      "Necklaces",
      "Pendants",
      "Cufflinks",
      "Signet Rings",
      "Leather & Gold Bracelets",
      "Personalized Jewellery",
      "Religious Jewellery",
    ],
  },
  {
    id: "kids",
    label: "Babies & Kids",
    image: "/products/petit-ange-bracelet.webp",
    blurb: "Name bracelets and baptism gifts",
    subs: [
      "Baby Bracelets",
      "Baby Earrings",
      "Baby Necklaces",
      "Baby Pendants",
      "Name Bracelets",
      "Identity Bracelets",
      "Personalized Gifts",
      "Newborn Gifts",
      "Baptism Gifts",
      "Birthday Gifts",
      "Kids Jewellery",
      "Baby Jewellery Sets",
    ],
  },
  {
    id: "bridal",
    label: "Engagement & Wedding",
    image: "/editorial/bridal.webp",
    blurb: "Solitaires, bands and bridal sets",
    subs: [
      "Engagement Rings",
      "Wedding Bands",
      "Diamond Rings",
      "Solitaire Rings",
      "Eternity Rings",
      "Bridal Jewellery",
      "Bridal Sets",
      "Couple Rings",
      "Anniversary Rings",
      "Custom Engagement Rings",
    ],
  },
  {
    id: "collections",
    label: "Collections",
    image: "/editorial/earrings.webp",
    blurb: "Diamonds, pearls, gemstones and more",
    subs: [
      "Jewellery Sets",
      "Diamonds",
      "Pearls",
      "Gemstones",
      "Religious Jewellery",
      "Limited Editions",
      "Signature Collection",
      "Timeless Classics",
      "Best Sellers",
      "Special Offers",
    ],
  },
];

export type Product = {
  slug: string;
  name: string;
  price: number;
  category: string;
  subcategory: string;
  material: string;
  image_url: string;
  description: string;
  is_new: boolean;
  active: boolean;
};

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: (): Promise<Product[]> => catalogProducts(),
});
export const infoQuery = queryOptions({
  queryKey: ["shop-info"],
  queryFn: () => shopInfo(),
  staleTime: 60000,
});
export function useCategories() {
  return useQuery(infoQuery).data?.categories ?? categories;
}

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;
