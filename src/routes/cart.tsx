import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Rita Yazbeck Jewellery" }, { name: "description", content: "Review the jewellery in your shopping bag." }, { property: "og:title", content: "Your Bag — Rita Yazbeck Jewellery" }, { property: "og:description", content: "Review the jewellery in your shopping bag." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: CartPage,
});

function CartPage() {
  const { data: all = [] } = useQuery(productsQuery);
  const findProduct = (slug: string) => all.find((p) => p.slug === slug);
  const { lines, setQty } = useCart();
  const rows = lines.flatMap((l) => { const p = findProduct(l.slug); return p ? [{ ...l, p }] : []; });
  const total = rows.reduce((a, r) => a + r.p.price * r.qty, 0);
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-5xl text-center mb-12">Your Bag</h1>
      {rows.length === 0 ? <div className="text-center"><p className="text-muted-foreground">Your bag is empty.</p><Link to="/shop" className="inline-block mt-6 border-b border-foreground eyebrow pb-1">Discover jewellery</Link></div> : (
        <>
          {rows.map((r) => (
            <div key={r.slug} className="flex gap-6 items-center border-b border-border py-6">
              <img src={r.p.image_url} alt={r.p.name} className="w-24 h-28 object-cover" />
              <div className="flex-1"><h3 className="text-2xl">{r.p.name}</h3><p className="text-xs text-muted-foreground">{r.p.material}</p>
                <div className="flex items-center gap-4 mt-3 text-sm"><button onClick={() => setQty(r.slug, r.qty - 1)} aria-label="Decrease">−</button><span>{r.qty}</span><button onClick={() => setQty(r.slug, r.qty + 1)} aria-label="Increase">+</button><button onClick={() => setQty(r.slug, 0)} className="ml-4 eyebrow text-muted-foreground">Remove</button></div></div>
              <p>{formatPrice(r.p.price * r.qty)}</p>
            </div>
          ))}
          <div className="flex justify-between text-xl mt-8"><span className="font-display">Total</span><span>{formatPrice(total)}</span></div>
          <p className="text-sm text-muted-foreground mt-2">Payment: Cash on Delivery</p>
          <Link to="/checkout" className="block text-center mt-8 bg-foreground text-background py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors">Checkout</Link>
        </>
      )}
    </div>
  );
}
