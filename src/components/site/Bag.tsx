import * as Dialog from "@radix-ui/react-dialog";
import { Link, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Gift, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { PieceImage } from "./PieceImage";
import { OrderHelp } from "./OrderHelp";

export function BagDrawer() {
  const { drawerOpen, closeDrawer, count } = useCart();
  const { t } = useI18n();
  const path = useLocation({ select: (l) => l.pathname });
  if (path === "/cart" || path === "/checkout") return null;
  return (
    <Dialog.Root
      open={drawerOpen}
      onOpenChange={(o) => {
        if (!o) closeDrawer();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="quick-shade" />
        <Dialog.Content className="shop-drawer" aria-describedby={undefined}>
          <div className="drawer-heading">
            <Dialog.Title>
              {t("bag")} <sup>{count}</sup>
            </Dialog.Title>
            <Dialog.Close aria-label={t("close")}>
              <X />
            </Dialog.Close>
          </div>
          <Bag drawer />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Bag({ drawer = false }: { drawer?: boolean }) {
  const { t } = useI18n();
  const { lines, setQty, closeDrawer } = useCart();
  const { data = [], isPending, isError, refetch } = useQuery(productsQuery);
  const rows = lines.map((line) => ({
    ...line,
    piece: data.find((p) => p.slug === line.slug && p.active),
  }));
  const pairings =
    drawer && rows.length === 1
      ? data
          .filter(
            (p) =>
              p.active && p.slug !== rows[0]?.slug && p.subcategory !== rows[0]?.piece?.subcategory,
          )
          .sort(
            (a, b) =>
              Number(b.category === rows[0]?.piece?.category) -
              Number(a.category === rows[0]?.piece?.category),
          )
          .slice(0, 3)
      : [];
  const total = rows.reduce((sum, { piece, qty }) => sum + (piece?.price ?? 0) * qty, 0);
  if (isPending)
    return (
      <p className="p-10 text-center" role="status">
        {t("loading")}
      </p>
    );
  if (isError)
    return (
      <div className="p-8 text-center">
        <p role="alert">{t("verifyItems")}</p>
        <button className="text-link mt-5" onClick={() => refetch()}>
          {t("retry")}
        </button>
      </div>
    );
  if (!rows.length)
    return (
      <div className="empty-state">
        <ShoppingBag size={38} strokeWidth={1} />
        <p>{t("emptyBag")}</p>
        <Link to="/shop" onClick={closeDrawer} className="action">
          {t("allJewellery")} <ArrowRight />
        </Link>
      </div>
    );
  return (
    <div className={drawer ? "drawer-bag" : "order-layout"}>
      <div className={drawer ? "drawer-scroll" : "bag-list"}>
        {rows.map(({ piece, slug, qty }) =>
          piece ? (
            <div key={slug} className="bag-item">
              <Link
                to="/product/$slug"
                params={{ slug }}
                onClick={closeDrawer}
                aria-label={piece.name}
                className="group"
              >
                <PieceImage piece={piece} thumbnail className="aspect-square" />
              </Link>
              <div className="min-w-0">
                <Link
                  to="/product/$slug"
                  params={{ slug }}
                  onClick={closeDrawer}
                  className="bag-name"
                >
                  {piece.name}
                </Link>
                <p className="text-xs text-muted-foreground mt-1">{piece.material}</p>
                <div className="bag-line">
                  <div className="stepper">
                    <button
                      aria-label={t("decrease")}
                      onClick={() => setQty(slug, qty - 1)}
                      disabled={qty <= 1}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{qty}</span>
                    <button
                      aria-label={t("increase")}
                      onClick={() => setQty(slug, qty + 1)}
                      disabled={qty >= 20}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <bdi dir="ltr">{formatPrice(piece.price * qty)}</bdi>
                </div>
                {qty >= 20 && <p className="text-xs mt-2">{t("quantityLimit")}</p>}
              </div>
              <button
                className="remove-line"
                onClick={() => setQty(slug, 0)}
                aria-label={t("remove") + " · " + piece.name}
              >
                <X size={17} />
              </button>
            </div>
          ) : (
            <div key={slug} className="flex items-center justify-between border-b py-8">
              {t("unavailable")}{" "}
              <button className="text-link" onClick={() => setQty(slug, 0)}>
                {t("remove")}
              </button>
            </div>
          ),
        )}
        {!!pairings.length && (
          <section className="bag-pairings">
            <h3>{t("more")}</h3>
            <div className="grid grid-cols-3 gap-3">
              {pairings.map((p) => (
                <Link
                  key={p.slug}
                  to="/product/$slug"
                  params={{ slug: p.slug }}
                  onClick={closeDrawer}
                  className="group"
                >
                  <PieceImage piece={p} thumbnail className="aspect-square" />
                  <span className="block mt-2">{p.name}</span>
                  <bdi dir="ltr" className="block mt-1 text-muted-foreground">
                    {formatPrice(p.price)}
                  </bdi>
                </Link>
              ))}
            </div>
          </section>
        )}
        {!drawer && (
          <Link to="/shop" className="text-link mt-8">
            {t("continueShopping")}
            <ArrowRight className="rtl:rotate-180" />
          </Link>
        )}
      </div>
      <aside className={drawer ? "drawer-bottom" : "order-panel"}>
        {!drawer && (
          <div className="order-cover">
            <h2>{t("summary")}</h2>
          </div>
        )}
        <div className={drawer ? "" : "order-inner"}>
          <div className="subtotal" aria-live="polite">
            <h3>{t("itemTotal")}</h3>
            <bdi dir="ltr">{formatPrice(total)}</bdi>
          </div>
          {!drawer && <p className="order-note">{t("payment")}</p>}
          {rows.every((row) => row.piece) && (
            <Link to="/checkout" className="action w-full" onClick={closeDrawer}>
              {t("checkout")}
              <ArrowRight />
            </Link>
          )}
          {drawer ? (
            <div className="flex gap-4 justify-between items-center mt-4 text-sm">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="underline underline-offset-4"
                aria-label={t("bag")}
              >
                {t("editBag")}
              </Link>
              <button onClick={closeDrawer}>{t("continueShopping")}</button>
            </div>
          ) : (
            <div className="order-note flex gap-3 items-center mt-5">
              <Gift className="shrink-0" size={19} />
              {t("giftText")}
            </div>
          )}
        </div>
        {!drawer && <OrderHelp />}
      </aside>
    </div>
  );
}
