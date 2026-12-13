import { describe, expect, it } from "vitest";
import type { Product } from "@/lib/catalog";
import { searchPieces, whatsapp } from "@/lib/jewellery";

const piece = (subcategory: string, active = true): Product => ({
  slug: "piece",
  name: "Gold",
  price: 120,
  category: "women",
  subcategory,
  material: "18K",
  image_url: "",
  description: "",
  is_new: false,
  active,
});

describe("Catalogue discovery", () => {
  it("groups signets and wedding bands with rings, excluding earrings", () => {
    const items = ["Signet Rings", "Wedding Bands", "Earrings", "Diamond Rings"].map((name) =>
      piece(name),
    );
    expect(searchPieces(items, "18k Rings").map((p) => p.subcategory)).toEqual([
      "Signet Rings",
      "Wedding Bands",
      "Diamond Rings",
    ]);
  });
  it("shows bangles with bracelets and hides unpublished pieces", () => {
    const items = [piece("Bangles"), piece("Bracelets", false), piece("Name Bracelets")];
    expect(searchPieces(items, "bracelet")).toEqual([items[0], items[2]]);
  });
  it("addresses the boutique and preserves special characters in a draft", () => {
    const message = "Lumière & Or — مقاس؟";
    expect(whatsapp()).toBe("https://wa.me/96176127888");
    expect(new URL(whatsapp(message)).searchParams.get("text")).toBe(message);
  });
});
