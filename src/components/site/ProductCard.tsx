import { Link } from "@tanstack/react-router";
import { formatPrice, type Product } from "@/lib/catalog";
export function ProductCard({ p }: { p: Product }) {
  return (
    <Link to="/product/$slug" params={{ slug: p.slug }} className="group block">
      <div className="aspect-[4/5] overflow-hidden bg-ivory"><img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
      <div className="pt-4 text-center">
        {p.isNew && <p className="eyebrow text-beige-dark mb-1">New</p>}
        <h3 className="text-xl">{p.name}</h3>
        <p className="text-xs text-muted-foreground mt-1">{p.material}</p>
        <p className="mt-2 text-sm">{formatPrice(p.price)}</p>
      </div>
    </Link>
  );
}
