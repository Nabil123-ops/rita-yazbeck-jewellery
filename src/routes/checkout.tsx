import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { placeOrder, placeOrderSignedIn } from "@/lib/orders.functions";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Cash on Delivery — Rita Yazbeck" }, { name: "description", content: "Complete your order and pay in cash on delivery." }, { property: "og:title", content: "Checkout — Cash on Delivery — Rita Yazbeck" }, { property: "og:description", content: "Complete your order and pay in cash on delivery." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Checkout,
});

const field = "w-full border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:border-foreground";

function Checkout() {
  const { data: all = [] } = useQuery(productsQuery);
  const findProduct = (slug: string) => all.find((p) => p.slug === slug);
  const { lines, clear } = useCart();
  const { user } = useAuth();
  const sendGuest = useServerFn(placeOrder);
  const sendUser = useServerFn(placeOrderSignedIn);
  const send = user ? sendUser : sendGuest;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const total = lines.reduce((a, l) => a + (findProduct(l.slug)?.price ?? 0) * l.qty, 0);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await send({ data: { name: String(f.get("name")), phone: String(f.get("phone")), city: String(f.get("city")), address: String(f.get("address")), notes: String(f.get("notes") ?? ""), lines } });
      clear(); setDone(r.id);
    } catch (x) { setErr(x instanceof Error ? x.message : "Something went wrong."); } finally { setBusy(false); }
  }

  if (done) return <div className="mx-auto max-w-xl px-6 py-24 text-center"><p className="eyebrow text-beige-dark">Thank you</p><h1 className="text-5xl mt-4">Your order is confirmed</h1><p className="mt-6 text-muted-foreground">Order {done}. Our concierge will call you to arrange delivery. Please have the amount ready in cash.</p><Link to="/" className="inline-block mt-8 border-b border-foreground eyebrow pb-1">Return home</Link></div>;
  if (!lines.length) return <div className="py-24 text-center"><p className="text-muted-foreground">Your bag is empty.</p><Link to="/shop" className="inline-block mt-6 border-b border-foreground eyebrow pb-1">Discover jewellery</Link></div>;

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-5xl text-center">Checkout</h1>
      <form onSubmit={submit} className="mt-12 space-y-4">
        <input name="name" required minLength={2} placeholder="Full name" className={field} />
        <input name="phone" required minLength={6} type="tel" placeholder="Phone number" className={field} />
        <input name="city" required minLength={2} placeholder="City" className={field} />
        <textarea name="address" required minLength={5} placeholder="Delivery address" rows={3} className={field} />
        <textarea name="notes" placeholder="Notes (engraving, sizing, gift message)" rows={2} className={field} />
        <div className="border border-foreground p-5 bg-ivory"><p className="eyebrow">Payment method</p><p className="mt-2 text-lg font-display">● Cash on Delivery</p><p className="text-sm text-muted-foreground">You pay in cash when your order is delivered.</p></div>
        <div className="flex justify-between text-xl pt-4"><span className="font-display">Total to pay on delivery</span><span>{formatPrice(total)}</span></div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button disabled={busy} className="w-full bg-foreground text-background py-4 eyebrow hover:bg-beige-dark hover:text-foreground transition-colors disabled:opacity-50">{busy ? "Placing order…" : "Place order"}</button>
      </form>
    </div>
  );
}
