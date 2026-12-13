import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { placeOrder, placeOrderSignedIn } from "@/lib/orders.functions";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Cash on Delivery — Rita Yazbeck" },
      { name: "description", content: "Complete your order and pay in cash on delivery." },
      { property: "og:title", content: "Checkout — Cash on Delivery — Rita Yazbeck" },
      { property: "og:description", content: "Complete your order and pay in cash on delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Checkout,
});

const field =
  "w-full border border-input bg-background px-4 py-3 text-base focus:outline-none focus:border-foreground";

function Checkout() {
  const { t } = useI18n();
  const { data: all = [], isPending, isError } = useQuery(productsQuery);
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
    e.preventDefault();
    setBusy(true);
    setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await send({
        data: {
          name: String(f.get("name")),
          phone: String(f.get("phone")),
          city: String(f.get("city")),
          address: String(f.get("address")),
          notes: String(f.get("notes") ?? ""),
          lines,
        },
      });
      clear();
      setDone(r.id);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="eyebrow text-beige-dark">Thank you</p>
        <h1 className="text-5xl mt-4">Your order is confirmed</h1>
        <p className="mt-6 text-muted-foreground">
          Order {done}. Our concierge will call you to arrange delivery. Please have the amount
          ready in cash.
        </p>
        <Link to="/" className="inline-block mt-8 border-b border-foreground eyebrow pb-1">
          Return home
        </Link>
      </div>
    );
  if (!lines.length)
    return (
      <div className="py-24 text-center">
        <p className="text-muted-foreground">Your bag is empty.</p>
        <Link to="/shop" className="inline-block mt-6 border-b border-foreground eyebrow pb-1">
          Discover jewellery
        </Link>
      </div>
    );

  if (isPending)
    return (
      <p className="py-20 text-center" role="status">
        Loading…
      </p>
    );
  if (isError || lines.some((l) => !findProduct(l.slug)?.active))
    return (
      <p className="py-20 text-center">
        We couldn’t verify every item.{" "}
        <Link to="/cart" className="underline">
          Review bag
        </Link>
      </p>
    );
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:py-20">
      <h1 className="section-title">Checkout</h1>
      <form onSubmit={submit} className="grid md:grid-cols-2 gap-10 lg:gap-16 items-start">
        <div className="grid gap-4 text-sm [&_label]:grid [&_label]:gap-2">
          <h2 className="text-3xl">Delivery details</h2>
          <label>
            Full name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              className={field}
            />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              autoComplete="tel"
              required
              minLength={6}
              maxLength={30}
              type="tel"
              className={field}
            />
          </label>
          <label>
            City
            <input
              name="city"
              autoComplete="address-level2"
              required
              minLength={2}
              maxLength={80}
              className={field}
            />
          </label>
          <label>
            Delivery address
            <textarea
              name="address"
              autoComplete="street-address"
              required
              minLength={5}
              maxLength={300}
              rows={3}
              className={field}
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              name="notes"
              placeholder="Engraving, sizing or gift message"
              maxLength={500}
              rows={2}
              className={field}
            />
          </label>
        </div>
        <aside className="bg-ivory p-6 lg:p-9">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl">Your order</h2>
            <Link to="/cart" className="underline text-sm">
              Edit bag
            </Link>
          </div>
          {lines.map((l) => {
            const piece = findProduct(l.slug)!;
            return (
              <div key={l.slug} className="flex justify-between py-5 border-b gap-3 text-sm">
                <p>
                  {piece.name} × {l.qty}
                </p>
                <span>{formatPrice(piece.price * l.qty)}</span>
              </div>
            );
          })}
          <div className="flex justify-between items-center mt-6">
            <h3 className="text-3xl">Total</h3>
            <span className="text-lg">{formatPrice(total)}</span>
          </div>
          <p className="eyebrow mt-7">{t("cod")}</p>
          <p className="text-sm text-muted-foreground mt-2">{t("payment")}</p>
          {err && (
            <p role="alert" className="text-sm text-destructive mt-4">
              {err}
            </p>
          )}
          <button disabled={busy} className="action w-full mt-6 disabled:opacity-50">
            {busy ? "Placing order…" : "Place order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
