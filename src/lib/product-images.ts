import { images } from "./catalog";

export const photoChoices = [
  [images.ring, "lumiere-solitaire"],
  [images.necklace, "aurore-pendant"],
  [images.bracelet, "eternelle-bangle"],
  [images.earrings, "celeste-drops"],
  [images.baby, "petit-ange-bracelet"],
  [images.men, "heritage-signet"],
  [images.bridal, "union-bands"],
] as const;

// Follow the admin's selected photo even if the product slug changes.
export function illustrationFor(slug: string, imageUrl: string) {
  const design =
    photoChoices.find(([url]) => url === imageUrl)?.[1] ??
    photoChoices.find(([, id]) => id === slug)?.[1];
  return design ? `/products/${design}.webp` : undefined;
}
