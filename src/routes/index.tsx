import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categories, images, productsQuery } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" }, { name: "description", content: "Discover fine gold and diamond jewellery for women, men, babies and brides. Cash on delivery." }, { property: "og:title", content: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" }, { property: "og:description", content: "Discover fine gold and diamond jewellery for women, men, babies and brides. Cash on delivery." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { t, cat } = useI18n();
  return (
    <>
      <section className="relative h-[82vh] min-h-[520px] overflow-hidden">
        <img src={images.hero} alt="Rita Yazbeck fine jewellery campaign" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/40 to-transparent" />
        <div className="relative mx-auto max-w-7xl h-full px-6 flex flex-col justify-center animate-rise">
          <p className="eyebrow mb-6">The New Collection</p>
          <h1 className="text-5xl md:text-7xl leading-[1.05] max-w-xl">Gold that tells<br /><em>your story</em></h1>
          <p className="mt-6 max-w-md text-muted-foreground">Fine jewellery crafted in 18K and 21K gold, set with brilliant diamonds — made to be worn, loved and passed on.</p>
          <div className="mt-10 flex gap-4">
            <Link to="/shop" className="bg-foreground text-background px-8 py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors">{t("discover")}</Link>
            <Link to="/shop" search={{ c: "bridal" }} className="border border-foreground px-8 py-4 eyebrow hover:bg-foreground hover:text-background transition-colors">Bridal</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-14"><p className="eyebrow text-beige-dark">Explore</p><h2 className="text-4xl md:text-5xl mt-3">{t("collections")}</h2><div className="mx-auto mt-6 h-px w-16 bg-beige-dark" /></div>
        <div className="grid gap-6 md:grid-cols-4">
          {categories.slice(0, 4).map((c) => (
            <Link key={c.id} to="/shop" search={{ c: c.id }} className="group">
              <div className="aspect-[3/4] overflow-hidden"><img src={c.image} alt={c.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
              <h3 className="text-2xl mt-4">{cat(c.id, c.label)}</h3><p className="text-sm text-muted-foreground">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-beige">
        <div className="mx-auto max-w-7xl px-6 py-24 grid md:grid-cols-2 gap-14 items-center">
          <img src={images.bridal} alt="Bridal rings" loading="lazy" className="w-full aspect-[4/3] object-cover" />
          <div><p className="eyebrow">Engagement & Wedding</p><h2 className="text-4xl md:text-5xl mt-4">For the promise of a lifetime</h2><p className="mt-6 text-muted-foreground max-w-md">Solitaires, wedding bands and bridal sets — or a ring designed with you, from the first sketch to the final stone.</p><Link to="/shop" search={{ c: "bridal" }} className="inline-block mt-8 border-b border-foreground pb-1 eyebrow">Explore bridal</Link></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-14"><p className="eyebrow text-beige-dark">Most Loved</p><h2 className="text-4xl md:text-5xl mt-3">{t("newArrivals")}</h2></div>
        <div className="grid gap-x-6 gap-y-14 grid-cols-2 md:grid-cols-4">{products.slice(0, 4).map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>

      <section className="border-y border-border">
        <div className="mx-auto max-w-7xl px-6 py-14 grid gap-8 md:grid-cols-3 text-center">
          {[["Cash on Delivery", "Pay in cash when your jewellery arrives."], ["Certified Gold", "Every piece hallmarked 18K or 21K."], ["Personal Concierge", "Advice, sizing and custom designs."]].map(([t, d]) => <div key={t}><h3 className="text-2xl">{t}</h3><p className="text-sm text-muted-foreground mt-2">{d}</p></div>)}
        </div>
      </section>
    </>
  );
}
