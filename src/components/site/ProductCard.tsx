import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart } from "lucide-react";
import { formatPrice, type Product } from "@/lib/catalog";
import { useWishlist } from "@/lib/wishlist";
import { useI18n } from "@/lib/i18n";
import { PieceImage } from "./PieceImage";
import { QuickView } from "./QuickView";

export function ProductCard({ p }: { p: Product }) {
  const { slugs, toggle } = useWishlist();
  const { t } = useI18n();
  const saved = slugs.includes(p.slug);
  return (
    <article className="group relative piece-card">
      <button
        onClick={() => toggle(p.slug)}
        aria-pressed={saved}
        aria-label={`${saved ? t("saved") : t("saveWishlist")} · ${p.name}`}
        className="absolute top-2 end-2 z-10 bg-background/90 hover:bg-background size-10 grid place-items-center rounded-full"
      >
        <Heart size={18} className={saved ? "fill-foreground" : ""} />
      </button>
      <Link to="/product/$slug" params={{ slug: p.slug }} className="block">
        <div className="relative">
          <PieceImage piece={p} className="aspect-[4/5]" />
          {p.is_new && (
            <p className="absolute top-3 start-2 bg-background/90 uppercase tracking-widest px-2 py-1 text-[10px]">
              {t("newPiece")}
            </p>
          )}
        </div>
        <div className="pt-4">
          <h3 className="text-xl md:text-2xl leading-tight flex items-center justify-between gap-1">
            {p.name}
            <ArrowUpRight size={17} className="hidden sm:block shrink-0 rtl:-scale-x-100" />
          </h3>
          <p className="text-xs text-muted-foreground mt-2">{p.material}</p>
          <p className="mt-2 text-sm font-semibold">{formatPrice(p.price)}</p>
        </div>
      </Link>
      <QuickView piece={p} />
    </article>
  );
}
