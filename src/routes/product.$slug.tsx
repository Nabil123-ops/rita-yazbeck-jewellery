import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { toast } from "sonner";
import { findProduct, formatPrice } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => { const p = findProduct(params.slug); if (!p) throw notFound(); return p; },
  head: ({ loaderData }) => ({ meta: loaderData ? [
    { title: `${loaderData.name} — Rita Yazbeck Jewellery` }, { name: "description", content: loaderData.description },
    { property: "og:title", content: loaderData.name }, { property: "og:description", content: loaderData.description },
    { property: "og:type", content: "product" }, { name: "twitter:card", content: "summary_large_image" },
  ] : [] }),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { add } = useCart();
  return (
    <div className="mx-auto max-w-7xl px-6 py-14 grid md:grid-cols-2 gap-14">
      <img src={p.image} alt={p.name} className="w-full aspect-[4/5] object-cover bg-ivory" />
      <div className="md:py-10">
        <Link to="/shop" className="eyebrow text-muted-foreground">← Back to jewellery</Link>
        <h1 className="text-5xl mt-6">{p.name}</h1>
        <p className="eyebrow text-beige-dark mt-3">{p.material}</p>
        <p className="text-2xl mt-6">{formatPrice(p.price)}</p>
        <div className="h-px bg-border my-8" />
        <p className="text-muted-foreground leading-relaxed">{p.description}</p>
        <button onClick={() => { add(p.slug); toast.success(`${p.name} added to your bag`); }} className="mt-10 w-full bg-foreground text-background py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors">Add to bag</button>
        <ul className="mt-8 space-y-2 text-sm text-muted-foreground"><li>· Cash on Delivery — pay when it arrives</li><li>· Presented in a signature Rita Yazbeck box</li><li>· Sizing and engraving by request</li></ul>
      </div>
    </div>
  );
}
