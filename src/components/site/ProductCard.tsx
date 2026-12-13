import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { formatPrice, type Product } from "@/lib/catalog";
import { useWishlist } from "@/lib/wishlist";
export function ProductCard({ p }: { p: Product }) {
  const { slugs, toggle } = useWishlist();
  const saved = slugs.includes(p.slug);
  return (
    <div className="group relative">
      <button onClick={() => toggle(p.slug)} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} className="absolute top-3 end-3 z-10 bg-background/80 p-2 rounded-full"><Heart className={`h-4 w-4 ${saved ? "fill-foreground" : ""}`} strokeWidth={1.2} /></button>
      <Link to="/product/$slug" params={{ slug: p.slug }} className="block">
        <div className="aspect-[4/5] overflow-hidden bg-ivory"><img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
        <div className="pt-4 text-center">
          {p.is_new && <p className="eyebrow text-beige-dark mb-1">New</p>}
          <h3 className="text-xl">{p.name}</h3>
          <p className="text-xs text-muted-foreground mt-1">{p.material}</p>
          <p className="mt-2 text-sm">{formatPrice(p.price)}</p>
        </div>
      </Link>
    </div>
  );
}
