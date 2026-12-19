import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useCategories, productsQuery } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { useI18n } from "@/lib/i18n";
import { matchesType, pieceTypes, searchPieces, whatsapp } from "@/lib/jewellery";
import { Grid2X2, Grid3X3 } from "lucide-react";
import { CollectionCover } from "@/components/site/CollectionCover";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/site/Brand";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({
    type: z.enum(pieceTypes).optional(),
    c: z.string().min(1).max(100).optional(),
    sub: z.string().optional(),
    q: z.string().optional(),
    new: z.boolean().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Shop Fine Jewellery — Rita Yazbeck" },
      {
        name: "description",
        content:
          "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds.",
      },
      { property: "og:title", content: "Shop Fine Jewellery — Rita Yazbeck" },
      {
        property: "og:description",
        content:
          "Browse rings, necklaces, bracelets, earrings and bridal jewellery in gold and diamonds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Shop,
});

function Shop() {
  const navigate = Route.useNavigate();
  const { c, sub, type, q, new: isNew } = Route.useSearch();
  const { data } = useSuspenseQuery(productsQuery);
  const { t, cat } = useI18n();
  const categories = useCategories();
  const category = categories.find((x) => x.id === c);
  const [large, setLarge] = useState(false);
  const [sort, setSort] = useState("");
  const matches = searchPieces(data, q ?? "").filter(
    (p) => (!isNew || p.is_new) && (!type || matchesType(p, type)),
  );
  // Until the first dedicated collection is published, let shoppers browse all styles.
  const allStyles = c === "collections" && !data.some((p) => p.active && p.category === c);
  const group = matches.filter((p) => !c || allStyles || p.category === c);
  const styles = [...new Set(group.map((p) => p.subcategory).filter(Boolean))];
  const list = group.filter((p) => !sub || p.subcategory === sub);
  if (sort) list.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  const title = q
    ? `“${q}”`
    : (sub ??
      (type
        ? t(type)
        : category
          ? cat(category.id, category.label)
          : isNew
            ? t("newArrivals")
            : t("allJewellery")));
  return (
    <>
      <CollectionCover title={title} photo={type ? `/editorial/${type}.webp` : category?.image} />
      <div className="wrap pb-20">
        <nav className="catalog-nav eyebrow" aria-label={t("collections")}>
          <Link
            to="/shop"
            className={!c && !q && !isNew && !type ? "underline underline-offset-8" : ""}
          >
            {t("allJewellery")}
          </Link>
          {categories.map((x) => (
            <Link
              key={x.id}
              to="/shop"
              search={{ c: x.id }}
              className={c === x.id ? "underline underline-offset-8" : "hover:text-beige-dark"}
            >
              {cat(x.id, x.label)}
            </Link>
          ))}
        </nav>
        <div className="catalog-tools flex gap-3 flex-wrap items-center justify-between border-t py-4 text-xs mb-3">
          <div className="flex items-center flex-wrap gap-3">
            <span aria-live="polite">
              {t("pieces")} ({list.length})
            </span>
            {(c || type || sub || q || isNew) && (
              <Link to="/shop" className="underline underline-offset-4">
                {t("reset")}
              </Link>
            )}
          </div>
          <a
            className="inline-flex items-center gap-2 sm:hidden"
            href={whatsapp()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={18} />
            WhatsApp
          </a>
          <div className="flex flex-wrap gap-3">
            {category && !allStyles ? (
              <select
                className="shop-select"
                aria-label={t("options")}
                value={sub ?? ""}
                onChange={(e) =>
                  navigate({ to: "/shop", search: { c, sub: e.target.value || undefined } })
                }
              >
                <option value="">{t("options")}</option>
                {styles.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <select
                aria-label={t("shopBy")}
                className="shop-select"
                value={type ?? ""}
                onChange={(event) =>
                  navigate({
                    to: "/shop",
                    search: {
                      type: pieceTypes.find((v) => v === event.target.value),
                      new: isNew,
                      q,
                    },
                  })
                }
              >
                <option value="">{t("options")}</option>
                {pieceTypes.map((id) => (
                  <option key={id} value={id}>
                    {t(id)}
                  </option>
                ))}
              </select>
            )}
            <select
              className="shop-select"
              aria-label={t("sort")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="">{t("sort")}</option>
              <option value="low">{t("low")}</option>
              <option value="high">{t("high")}</option>
            </select>
            <div className="grid-options">
              <button
                aria-pressed={large}
                onClick={() => setLarge(true)}
                aria-label={t("largeImages")}
              >
                <Grid2X2 size={18} />
              </button>
              <button
                aria-pressed={!large}
                onClick={() => setLarge(false)}
                aria-label={t("compact")}
              >
                <Grid3X3 size={18} />
              </button>
            </div>
          </div>
        </div>
        {list.length ? (
          <div
            className={
              large
                ? "grid gap-x-6 gap-y-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                : "grid gap-x-4 gap-y-12 grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
            }
          >
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <div className="text-center bg-ivory px-5 py-14">
            <h2 className="text-4xl">{t("empty")}</h2>
            <p className="mx-auto max-w-md my-5 text-muted-foreground">{t("help")}</p>
            <a className="action" href={whatsapp()}>
              <WhatsAppIcon />
              {t("chat")}
            </a>
          </div>
        )}
      </div>
    </>
  );
}
