import { CollectionCover } from "@/components/site/CollectionCover";
import { useI18n } from "@/lib/i18n";
import { Heart, ArrowRight } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/catalog";
import { useWishlist } from "@/lib/wishlist";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — Rita Yazbeck Jewellery" },
      { name: "description", content: "The pieces you have saved at Rita Yazbeck Jewellery." },
      { property: "og:title", content: "Wishlist — Rita Yazbeck Jewellery" },
      {
        property: "og:description",
        content: "The pieces you have saved at Rita Yazbeck Jewellery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const { slugs, signedIn } = useWishlist();
  const { t } = useI18n();
  const { data = [], isPending } = useQuery(productsQuery);
  const items = data.filter((p) => p.active && slugs.includes(p.slug));
  return (
    <>
      <CollectionCover title={t("wishlist")} photo="/editorial/earrings.webp" />
      <div className="wrap py-12">
        {signedIn && isPending ? (
          <p role="status">{t("loading")}</p>
        ) : items.length ? (
          <div className="grid gap-x-4 gap-y-12 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Heart size={34} />
            <p>{signedIn ? t("emptyWishlist") : t("wishlistSignIn")}</p>
            <Link to={signedIn ? "/shop" : "/auth"} className="action">
              {signedIn ? t("allJewellery") : t("signIn")} <ArrowRight />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
