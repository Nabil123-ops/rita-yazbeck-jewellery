import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { PieceImage } from "@/components/site/PieceImage";
import { Minus, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag — Rita Yazbeck Jewellery" },
      { name: "description", content: "Review the jewellery in your shopping bag." },
      { property: "og:title", content: "Your Bag — Rita Yazbeck Jewellery" },
      { property: "og:description", content: "Review the jewellery in your shopping bag." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { data: all = [], isPending, isError } = useQuery(productsQuery);
  const findProduct = (slug: string) => all.find((p) => p.slug === slug);
  const { lines, setQty } = useCart();
  const rows = lines.flatMap((l) => {
    const p = findProduct(l.slug);
    return p?.active ? [{ ...l, p }] : [];
  });
  const total = rows.reduce((a, r) => a + r.p.price * r.qty, 0);
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-5xl px-5 py-14 md:py-20">
      <h1 className="section-title">
        {t("bag")} ({lines.reduce((sum, l) => sum + l.qty, 0)})
      </h1>
      {isPending ? (
        <p role="status" className="text-center">
          Loading…
        </p>
      ) : isError ? (
        <p className="text-center" role="alert">
          Please refresh to load your bag.
        </p>
      ) : !lines.length ? (
        <div className="text-center">
          <p className="text-muted-foreground">Your bag is empty.</p>
          <Link to="/shop" className="action mt-6">
            {t("allJewellery")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 md:gap-12 md:grid-cols-[1fr_20rem] items-start">
          <div className="border-t">
            {lines.map(({ slug, qty }) => {
              const piece = findProduct(slug);
              if (!piece?.active)
                return (
                  <div key={slug} className="py-6 border-b">
                    This piece is unavailable.{" "}
                    <button className="underline" onClick={() => setQty(slug, 0)}>
                      Remove
                    </button>
                  </div>
                );
              return (
                <div key={slug} className="flex gap-4 py-5 border-b">
                  <Link to="/product/$slug" params={{ slug }} aria-label={piece.name}>
                    <PieceImage thumbnail piece={piece} className="w-24 h-32 text-center" />
                  </Link>
                  <div className="flex-1">
                    <Link
                      to="/product/$slug"
                      params={{ slug }}
                      className="font-display text-2xl leading-tight"
                    >
                      {piece.name}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-1">{piece.material}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
                      <div className="flex items-center text-sm">
                        <button
                          className="size-9 grid place-items-center border"
                          disabled={qty === 1}
                          onClick={() => setQty(slug, qty - 1)}
                          aria-label="Decrease"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center">{qty}</span>
                        <button
                          className="size-9 grid place-items-center border"
                          disabled={qty >= 20}
                          onClick={() => setQty(slug, qty + 1)}
                          aria-label="Increase"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          className="size-10 grid place-items-center"
                          onClick={() => setQty(slug, 0)}
                          aria-label="Remove"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <span>{formatPrice(piece.price * qty)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="bg-ivory p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl">Total</h2>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="text-sm mt-3 text-muted-foreground">{t("payment")}</p>
            {lines.every((l) => findProduct(l.slug)?.active) && (
              <Link to="/checkout" className="action w-full mt-6">
                {t("checkout")}
              </Link>
            )}
            <Link
              to="/shop"
              className="block text-center underline underline-offset-4 mt-5 text-sm"
            >
              {t("allJewellery")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
