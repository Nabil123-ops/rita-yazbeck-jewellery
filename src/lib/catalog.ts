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
  hero: hero.url, ring: ring.url, necklace: necklace.url, bracelet: bracelet.url,
  earrings: earrings.url, baby: baby.url, men: men.url, bridal: bridal.url, logo: logo.url,
};

export type Category = "women" | "men" | "kids" | "bridal";
export const categories: { id: Category; label: string; image: string; blurb: string }[] = [
  { id: "women", label: "Women", image: images.necklace, blurb: "Necklaces, earrings, bracelets and rings" },
  { id: "men", label: "Men", image: images.men, blurb: "Signet rings, chains and bracelets" },
  { id: "kids", label: "Babies & Kids", image: images.baby, blurb: "Name bracelets and baptism gifts" },
  { id: "bridal", label: "Engagement & Wedding", image: images.bridal, blurb: "Solitaires, bands and bridal sets" },
];

export type Product = {
  slug: string; name: string; price: number; category: Category; material: string;
  image: string; description: string; isNew?: boolean;
};

export const products: Product[] = [
  { slug: "lumiere-solitaire", name: "Lumière Solitaire Ring", price: 2450, category: "bridal", material: "18K Yellow Gold · Diamond", image: images.ring, description: "A single brilliant diamond held aloft in a slender band of 18K gold — the purest expression of a promise.", isNew: true },
  { slug: "aurore-pendant", name: "Aurore Diamond Pendant", price: 890, category: "women", material: "18K Yellow Gold · Diamond", image: images.necklace, description: "A whisper-fine chain carrying a luminous diamond, designed to be worn every day and treasured for a lifetime.", isNew: true },
  { slug: "eternelle-bangle", name: "Éternelle Bangle", price: 1650, category: "women", material: "18K Yellow Gold · Diamonds", image: images.bracelet, description: "A sculpted bangle set with a constellation of diamonds, catching light with every movement." },
  { slug: "celeste-drops", name: "Céleste Drop Earrings", price: 1180, category: "women", material: "18K Yellow Gold · Diamonds", image: images.earrings, description: "Graceful drops of gold and diamond that frame the face with quiet radiance.", isNew: true },
  { slug: "petit-ange-bracelet", name: "Petit Ange Name Bracelet", price: 320, category: "kids", material: "18K Yellow Gold", image: images.baby, description: "A delicate name bracelet for the littlest ones, personalised by hand — a first heirloom." },
  { slug: "heritage-signet", name: "Héritage Signet Ring", price: 1350, category: "men", material: "21K Yellow Gold", image: images.men, description: "A bold signet in solid gold, ready to carry your initials or family crest." },
  { slug: "union-bands", name: "Union Wedding Bands", price: 1900, category: "bridal", material: "18K Yellow Gold · Pair", image: images.bridal, description: "A matching pair of polished wedding bands, crafted to be worn side by side forever." },
];

export const formatPrice = (n: number) => `$${n.toLocaleString("en-US")}`;
export const findProduct = (slug: string) => products.find((p) => p.slug === slug);
