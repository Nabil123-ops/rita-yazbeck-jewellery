import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { categories, products } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({ c: z.enum(["women", "men", "kids", "bridal"]).optional() }),
  head: () => ({ meta: [{ title: "Shop Fine Jewellery — Rita Yazbeck" }, { name: "description", content: "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds." }, { property: "og:title", content: "Shop Fine Jewellery — Rita Yazbeck" }, { property: "og:description", content: "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Shop,
});

function Shop() {
  const { c } = Route.useSearch();
  const cat = categories.find((x) => x.id === c);
  const list = c ? products.filter((p) => p.category === c) : products;
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="text-center"><p className="eyebrow text-beige-dark">Rita Yazbeck</p><h1 className="text-5xl mt-3">{cat?.label ?? "All Jewellery"}</h1></div>
      <div className="flex flex-wrap justify-center gap-6 mt-10 mb-14 eyebrow">
        <Link to="/shop" className={!c ? "border-b border-foreground pb-1" : "text-muted-foreground"}>All</Link>
        {categories.map((x) => <Link key={x.id} to="/shop" search={{ c: x.id }} className={c === x.id ? "border-b border-foreground pb-1" : "text-muted-foreground"}>{x.label}</Link>)}
      </div>
      <div className="grid gap-x-6 gap-y-14 grid-cols-2 md:grid-cols-4">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
    </div>
  );
}
