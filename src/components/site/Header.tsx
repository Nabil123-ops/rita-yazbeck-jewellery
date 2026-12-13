import { Link } from "@tanstack/react-router";
import { ShoppingBag, Search, User } from "lucide-react";
import { useEffect, useState } from "react";
import { images } from "@/lib/catalog";
import { useCart } from "@/lib/cart";

const nav = [
  { to: "/shop", label: "Women", search: { c: "women" } },
  { to: "/shop", label: "Men", search: { c: "men" } },
  { to: "/shop", label: "Babies & Kids", search: { c: "kids" } },
  { to: "/shop", label: "Engagement & Wedding", search: { c: "bridal" } },
  { to: "/shop", label: "All Jewellery", search: {} },
  { to: "/our-story", label: "Our Story", search: {} },
  { to: "/contact", label: "Contact", search: {} },
] as const;

export function Header() {
  const { count } = useCart();
  const [small, setSmall] = useState(false);
  useEffect(() => { const f = () => setSmall(window.scrollY > 40); f(); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
      <div className="bg-beige-dark text-foreground text-center eyebrow py-2">New Collection Now Available · Cash on Delivery Nationwide</div>
      <div className="mx-auto max-w-7xl px-6 grid grid-cols-3 items-center">
        <div className="flex gap-5 text-foreground"><Link to="/shop" aria-label="Search"><Search className="h-4 w-4" strokeWidth={1.2} /></Link><span className="eyebrow hidden md:inline">EN</span></div>
        <Link to="/" className="justify-self-center"><img src={images.logo} alt="Rita Yazbeck Jewellery" className={`transition-all duration-500 ${small ? "h-12" : "h-20"} py-1`} /></Link>
        <div className="flex gap-5 justify-self-end items-center">
          <Link to="/contact" aria-label="Account"><User className="h-4 w-4" strokeWidth={1.2} /></Link>
          <Link to="/cart" aria-label="Shopping bag" className="relative"><ShoppingBag className="h-4 w-4" strokeWidth={1.2} />{count > 0 && <span className="absolute -top-2 -right-3 bg-foreground text-background text-[10px] h-4 min-w-4 px-1 grid place-items-center rounded-full">{count}</span>}</Link>
        </div>
      </div>
      <nav className="hidden md:flex justify-center gap-8 pb-3 eyebrow">
        {nav.map((n) => <Link key={n.label} to={n.to} search={n.search} className="hover:text-beige-dark transition-colors">{n.label}</Link>)}
      </nav>
      <nav className="md:hidden flex overflow-x-auto gap-6 px-6 pb-3 eyebrow whitespace-nowrap">
        {nav.map((n) => <Link key={n.label} to={n.to} search={n.search}>{n.label}</Link>)}
      </nav>
    </header>
  );
}
