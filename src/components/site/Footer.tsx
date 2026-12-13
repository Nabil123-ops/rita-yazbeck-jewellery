import { Link } from "@tanstack/react-router";
import { images } from "@/lib/catalog";
export function Footer() {
  return (
    <footer className="bg-beige mt-24">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-10 md:grid-cols-4 text-sm">
        <div><img src={images.logo} alt="Rita Yazbeck Jewellery" className="h-20" /></div>
        <div className="space-y-2"><p className="eyebrow mb-4">Shop</p><Link to="/shop" search={{ c: "women" }} className="block">Women</Link><Link to="/shop" search={{ c: "men" }} className="block">Men</Link><Link to="/shop" search={{ c: "kids" }} className="block">Babies & Kids</Link><Link to="/shop" search={{ c: "bridal" }} className="block">Engagement & Wedding</Link></div>
        <div className="space-y-2"><p className="eyebrow mb-4">Maison</p><Link to="/our-story" className="block">Our Story</Link><Link to="/contact" className="block">Contact & Concierge</Link></div>
        <div className="space-y-2"><p className="eyebrow mb-4">Payment</p><p>Cash on Delivery only.</p><p className="text-muted-foreground">Pay in cash when your jewellery arrives at your door.</p></div>
      </div>
      <div className="border-t border-foreground/10 text-center eyebrow py-6">© {new Date().getFullYear()} Rita Yazbeck Jewellery</div>
    </footer>
  );
}
