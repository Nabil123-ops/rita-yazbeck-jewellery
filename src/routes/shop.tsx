import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { categories, categoryIds, productsQuery } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({ c: z.enum(categoryIds).optional(), sub: z.string().optional(), q: z.string().optional(), new: z.boolean().optional() }),
  head: () => ({ meta: [{ title: "Shop Fine Jewellery — Rita Yazbeck" }, { name: "description", content: "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds." }, { property: "og:title", content: "Shop Fine Jewellery — Rita Yazbeck" }, { property: "og:description", content: "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Shop,
});

function Shop() {
  const { c, sub, q, new: isNew } = Route.useSearch();
  const { data } = useSuspenseQuery(productsQuery);
  const { t, cat } = useI18n();
  const category = categories.find((x) => x.id === c);
  const needle = q?.toLowerCase();
  const list = data.filter((p) => p.active && (!c || p.category === c) && (!sub || p.subcategory === sub) && (!isNew || p.is_new)
    && (!needle || [p.name, p.material, p.subcategory, p.category, p.description].join(" ").toLowerCase().includes(needle)));
  const title = q ? `“${q}”` : sub ?? (category ? cat(category.id, category.label) : isNew ? t("newArrivals") : t("allJewellery"));
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="text-center"><p className="eyebrow text-beige-dark">{category ? cat(category.id, category.label) : "Rita Yazbeck"}</p><h1 className="text-5xl mt-3">{title}</h1></div>
      <div className="flex flex-wrap justify-center gap-6 mt-10 mb-6 eyebrow">
        <Link to="/shop" className={!c ? "border-b border-foreground pb-1" : "text-muted-foreground"}>{t("allJewellery")}</Link>
        {categories.map((x) => <Link key={x.id} to="/shop" search={{ c: x.id }} className={c === x.id ? "border-b border-foreground pb-1" : "text-muted-foreground"}>{cat(x.id, x.label)}</Link>)}
      </div>
      {category && <div className="flex flex-wrap justify-center gap-2 mb-14">{category.subs.map((s) => <Link key={s} to="/shop" search={{ c: category.id, sub: s }} className={`px-3 py-1 text-xs border ${sub === s ? "border-foreground" : "border-border text-muted-foreground"}`}>{s}</Link>)}</div>}
      {list.length ? <div className="grid gap-x-6 gap-y-14 grid-cols-2 md:grid-cols-4 mt-10">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        : <p className="text-center text-muted-foreground mt-16">No pieces found yet. Our concierge can source or create it for you — <Link to="/contact" className="underline">contact us</Link>.</p>}
    </div>
  );
}
