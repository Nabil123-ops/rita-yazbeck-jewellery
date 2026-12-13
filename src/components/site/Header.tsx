import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { categories, images } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { languages, useI18n, type Lang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

function useAnnouncement() {
  return useQuery({
    queryKey: ["announcement"],
    queryFn: async () => (await supabase.from("site_settings").select("value").eq("key", "announcement").maybeSingle()).data?.value ?? "",
  }).data;
}

function LangSelect() {
  const { lang, setLang } = useI18n();
  return (
    <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="bg-transparent eyebrow cursor-pointer focus:outline-none">
      {languages.map((l) => <option key={l.code} value={l.code}>{l.code.toUpperCase()}</option>)}
    </select>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    onClose();
    navigate({ to: "/shop", search: { q: q || undefined } });
  };
  return (
    <div className="fixed inset-0 z-50 bg-background/98 animate-rise">
      <button onClick={onClose} aria-label="Close search" className="absolute top-8 end-8"><X className="h-6 w-6" strokeWidth={1} /></button>
      <form onSubmit={submit} className="mx-auto max-w-3xl px-6 pt-[22vh]">
        <p className="eyebrow text-beige-dark text-center">{t("search")}</p>
        <input name="q" autoFocus placeholder={t("searchPlaceholder")} className="mt-6 w-full bg-transparent border-b border-foreground py-4 text-3xl md:text-5xl font-display text-center focus:outline-none placeholder:text-muted-foreground/50" />
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {["Diamond", "Engagement", "Name Bracelet", "Signet", "Earrings"].map((s) => (
            <button key={s} type="button" onClick={() => { onClose(); navigate({ to: "/shop", search: { q: s } }); }} className="border border-border px-4 py-2 eyebrow hover:border-foreground">{s}</button>
          ))}
        </div>
      </form>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { t, cat } = useI18n();
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-50 flex">
      <button aria-label="Close menu" onClick={onClose} className="absolute inset-0 bg-foreground/30" />
      <aside className="relative w-[88%] max-w-sm h-full bg-background overflow-y-auto animate-rise">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <img src={images.logo} alt="Rita Yazbeck Jewellery" className="h-12" />
          <button onClick={onClose} aria-label="Close menu"><X className="h-5 w-5" strokeWidth={1} /></button>
        </div>
        <nav className="px-6 py-4">
          {categories.map((c) => (
            <div key={c.id} className="border-b border-border">
              <button onClick={() => setOpen(open === c.id ? null : c.id)} className="w-full flex justify-between items-center py-4 font-display text-2xl">
                {cat(c.id, c.label)}<ChevronDown className={`h-4 w-4 transition-transform ${open === c.id ? "rotate-180" : ""}`} strokeWidth={1} />
              </button>
              {open === c.id && (
                <div className="pb-4 grid gap-2">
                  <Link to="/shop" search={{ c: c.id }} onClick={onClose} className="eyebrow text-beige-dark">{t("viewAll")}</Link>
                  {c.subs.map((s) => <Link key={s} to="/shop" search={{ c: c.id, sub: s }} onClick={onClose} className="text-sm text-muted-foreground">{s}</Link>)}
                </div>
              )}
            </div>
          ))}
          <div className="grid gap-4 py-6 eyebrow">
            <Link to="/shop" search={{ new: true }} onClick={onClose}>{t("newArrivals")}</Link>
            <Link to="/our-story" onClick={onClose}>{t("ourStory")}</Link>
            <Link to="/contact" onClick={onClose}>{t("contact")}</Link>
            <Link to="/wishlist" onClick={onClose}>{t("wishlist")}</Link>
            <Link to={user ? "/account" : "/auth"} onClick={onClose}>{user ? t("account") : t("signIn")}</Link>
            {isAdmin && <Link to="/admin" onClick={onClose}>{t("admin")}</Link>}
          </div>
          <div className="border-t border-border pt-4"><LangSelect /></div>
        </nav>
      </aside>
    </div>
  );
}

export function Header() {
  const { count } = useCart();
  const { slugs } = useWishlist();
  const { user, isAdmin } = useAuth();
  const { t, cat } = useI18n();
  const announcement = useAnnouncement();
  const [small, setSmall] = useState(false);
  const [mega, setMega] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { const f = () => setSmall(window.scrollY > 40); f(); window.addEventListener("scroll", f); return () => window.removeEventListener("scroll", f); }, []);
  const active = categories.find((c) => c.id === mega);
  const Badge = ({ n }: { n: number }) => n > 0 ? <span className="absolute -top-2 -end-3 bg-foreground text-background text-[10px] h-4 min-w-4 px-1 grid place-items-center rounded-full">{n}</span> : null;

  return (
    <>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur" onMouseLeave={() => setMega(null)}>
        {announcement && <div className="bg-beige-dark text-foreground text-center eyebrow py-2 px-4">{announcement}</div>}
        <div className={`mx-auto max-w-7xl px-6 grid grid-cols-3 items-center transition-all duration-500 ${small ? "py-1" : "py-3"}`}>
          <div className="flex gap-5 items-center">
            <button onClick={() => setMenuOpen(true)} aria-label={t("menu")} className="lg:hidden"><Menu className="h-5 w-5" strokeWidth={1} /></button>
            <button onClick={() => setSearchOpen(true)} aria-label={t("search")} className="flex items-center gap-2"><Search className="h-4 w-4" strokeWidth={1.2} /><span className="eyebrow hidden md:inline">{t("search")}</span></button>
            <span className="hidden lg:inline"><LangSelect /></span>
          </div>
          <Link to="/" className="justify-self-center"><img src={images.logo} alt="Rita Yazbeck Jewellery" className={`transition-all duration-500 ${small ? "h-12" : "h-20 md:h-24"}`} /></Link>
          <div className="flex gap-5 justify-self-end items-center">
            {isAdmin && <Link to="/admin" className="eyebrow hidden md:inline">{t("admin")}</Link>}
            <Link to={user ? "/account" : "/auth"} aria-label={t("account")} className="hidden sm:inline"><User className="h-4 w-4" strokeWidth={1.2} /></Link>
            <Link to="/wishlist" aria-label={t("wishlist")} className="relative"><Heart className="h-4 w-4" strokeWidth={1.2} /><Badge n={slugs.length} /></Link>
            <Link to="/cart" aria-label={t("bag")} className="relative"><ShoppingBag className="h-4 w-4" strokeWidth={1.2} /><Badge n={count} /></Link>
          </div>
        </div>
        <nav className="hidden lg:flex justify-center gap-9 pb-3 eyebrow border-b border-border">
          {categories.map((c) => (
            <Link key={c.id} to="/shop" search={{ c: c.id }} onMouseEnter={() => setMega(c.id)} className={`pb-1 border-b transition-colors ${mega === c.id ? "border-foreground" : "border-transparent"} hover:text-beige-dark`}>{cat(c.id, c.label)}</Link>
          ))}
          <Link to="/shop" search={{ new: true }} onMouseEnter={() => setMega(null)} className="hover:text-beige-dark">{t("newArrivals")}</Link>
          <Link to="/our-story" onMouseEnter={() => setMega(null)} className="hover:text-beige-dark">{t("ourStory")}</Link>
          <Link to="/contact" onMouseEnter={() => setMega(null)} className="hover:text-beige-dark">{t("contact")}</Link>
        </nav>
        {active && (
          <div className="hidden lg:block absolute inset-x-0 top-full bg-background border-b border-border shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--foreground)_25%,transparent)] animate-rise">
            <div className="mx-auto max-w-7xl px-6 py-10 grid grid-cols-[1fr_1fr_360px] gap-10">
              <div className="col-span-2">
                <p className="eyebrow text-beige-dark mb-5">{cat(active.id, active.label)}</p>
                <div className="grid grid-cols-3 gap-x-8 gap-y-3">
                  {active.subs.map((s) => <Link key={s} to="/shop" search={{ c: active.id, sub: s }} onClick={() => setMega(null)} className="text-sm hover:text-beige-dark transition-colors">{s}</Link>)}
                </div>
                <Link to="/shop" search={{ c: active.id }} onClick={() => setMega(null)} className="inline-block mt-8 eyebrow border-b border-foreground pb-1">{t("viewAll")}</Link>
              </div>
              <Link to="/shop" search={{ c: active.id }} onClick={() => setMega(null)} className="group block">
                <div className="aspect-[4/3] overflow-hidden"><img src={active.image} alt={active.label} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
                <p className="mt-3 font-display text-xl">{active.blurb}</p>
              </Link>
            </div>
          </div>
        )}
      </header>
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </>
  );
}
