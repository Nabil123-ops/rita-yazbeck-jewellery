import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/catalog";
import { useWishlist } from "@/lib/wishlist";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Rita Yazbeck Jewellery" }, { name: "description", content: "The pieces you have saved at Rita Yazbeck Jewellery." }, { property: "og:title", content: "Wishlist — Rita Yazbeck Jewellery" }, { property: "og:description", content: "The pieces you have saved at Rita Yazbeck Jewellery." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Wishlist,
});

function Wishlist() {
  const { slugs, signedIn } = useWishlist();
  const { data = [] } = useQuery(productsQuery);
  const items = data.filter((p) => slugs.includes(p.slug));
  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-5xl text-center">Wishlist</h1>
      {!signedIn ? <p className="text-center mt-10 text-muted-foreground"><Link to="/auth" className="underline">Sign in</Link> to save your favourite pieces.</p>
        : items.length ? <div className="grid gap-x-6 gap-y-14 grid-cols-2 md:grid-cols-4 mt-14">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        : <p className="text-center mt-10 text-muted-foreground">Nothing saved yet. Tap the heart on any piece.</p>}
    </div>
  );
}
