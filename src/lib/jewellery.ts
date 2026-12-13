import type { Product } from "./catalog";

export const pieceTypes = ["rings", "necklaces", "earrings", "bracelets"] as const;
export type PieceType = (typeof pieceTypes)[number];

const patterns: Record<PieceType, RegExp> = {
  rings: /\b(rings?|wedding bands?)\b/i,
  necklaces: /\b(necklaces?|pendants?|chains?)\b/i,
  bracelets: /\b(bracelets?|bangles?)\b/i,
  earrings: /\bearrings?\b/i,
};

export function matchesType(p: Product, type: PieceType) {
  return patterns[type].test(p.subcategory);
}

export function searchPieces(products: Product[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return products.filter((p) => {
    if (!p.active) return false;
    const text = [p.name, p.material, p.subcategory, p.category, p.description]
      .join(" ")
      .toLowerCase();
    return words.every((word) => {
      const type = pieceTypes.find((key) => word === key || word === key.slice(0, -1));
      return type ? matchesType(p, type) : text.includes(word);
    });
  });
}

export const phone = "+961 76 127 888";
export function whatsapp(message?: string) {
  const url = "https://wa.me/" + phone.replace(/\D/g, "");
  return message ? url + "?text=" + encodeURIComponent(message) : url;
}
