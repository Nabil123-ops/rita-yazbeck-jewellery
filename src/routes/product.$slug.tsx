import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const all = await context.queryClient.ensureQueryData(productsQuery);
    const p = all.find((x) => x.slug === params.slug && x.active);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({ meta: loaderData ? [
    { title: `${loaderData.name} — Rita Yazbeck Jewellery` }, { name: "description", content: loaderData.description },
    { property: "og:title", content: loaderData.name }, { property: "og:description", content: loaderData.description },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] : [{ title: "Unavailable — Rita Yazbeck Jewellery" }, { name: "robots", content: "noindex" }] }),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { add } = useCart();
  const { slugs, toggle } = useWishlist();
  const { t } = useI18n();
  const saved = slugs.includes(p.slug);
  return (
    <div className="mx-auto max-w-7xl px-6 py-14 grid md:grid-cols-2 gap-14">
      <img src={p.image_url} alt={p.name} className="w-full aspect-[4/5] object-cover bg-ivory" />
      <div className="md:py-10">
        <Link to="/shop" className="eyebrow text-muted-foreground">← {t("allJewellery")}</Link>
        <h1 className="text-5xl mt-6">{p.name}</h1>
        <p className="eyebrow text-beige-dark mt-3">{p.material}</p>
        <p className="text-2xl mt-6">{formatPrice(p.price)}</p>
        <div className="h-px bg-border my-8" />
        <p className="text-muted-foreground leading-relaxed">{p.description}</p>
        <button onClick={() => { add(p.slug); toast.success(`${p.name} added to your bag`); }} className="mt-10 w-full bg-foreground text-background py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors">{t("addToBag")}</button>
        <button onClick={() => toggle(p.slug)} className="mt-3 w-full border border-foreground py-4 eyebrow flex justify-center items-center gap-2"><Heart className={`h-4 w-4 ${saved ? "fill-foreground" : ""}`} strokeWidth={1.2} />{saved ? t("saved") : t("saveWishlist")}</button>
        <ul className="mt-8 space-y-2 text-sm text-muted-foreground"><li>· {t("cod")}</li><li>· Presented in a signature Rita Yazbeck box</li><li>· Sizing and engraving by request</li></ul>
      </div>
    </div>
  );
}
