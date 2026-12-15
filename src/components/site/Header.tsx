import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Globe2,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { categories, formatPrice, productsQuery, type Category } from "@/lib/catalog";
import { pieceTypes, searchPieces, whatsapp } from "@/lib/jewellery";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useAuth } from "@/lib/auth";
import { languages, useI18n, type Lang } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { PieceImage } from "./PieceImage";
import { Brand, WhatsAppIcon } from "./Brand";

function Announcement() {
  const { t } = useI18n();
  const { data } = useQuery({
    queryKey: ["announcement"],
    queryFn: async () =>
      (await supabase.from("site_settings").select("value").eq("key", "announcement").maybeSingle())
        .data?.value ?? "",
  });
  return data !== "" ? (
    <div className="announcement" dir="auto">
      {data ?? t("delivery")}
    </div>
  ) : null;
}

function LangSelect() {
  const { lang, setLang } = useI18n();
  return (
    <label className="relative flex items-center gap-2">
      <Globe2 size={17} />
      <select
        aria-label="Language"
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="absolute inset-0 w-full opacity-0 cursor-pointer"
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      <span className="text-xs uppercase">{lang}</span>
      <ChevronDown size={13} />
    </label>
  );
}

function SearchPanel({ close }: { close: () => void }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const { data } = useQuery(productsQuery);
  const navigate = useNavigate();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    close();
    navigate({ to: "/shop", search: { q: query.trim() || undefined } });
  };
  const results = searchPieces(data ?? [], query);
  return (
    <div className="mx-auto max-w-2xl px-6 pb-12 pt-14">
      <form onSubmit={submit} className="flex items-center border-b border-foreground">
        <input
          id="catalog-search"
          type="search"
          aria-label={t("search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="min-w-0 flex-1 py-4 font-display text-2xl sm:text-4xl focus:outline-none"
        />
        <button className="p-3" aria-label={t("search")}>
          <Search />
        </button>
      </form>
      {query.trim() ? (
        <div className="mt-6 grid gap-3">
          {results.slice(0, 4).map((p) => (
            <Link
              key={p.slug}
              onClick={close}
              to="/product/$slug"
              params={{ slug: p.slug }}
              className="flex gap-4 items-center hover:text-beige-dark"
            >
              <PieceImage piece={p} thumbnail className="size-14 shrink-0" />
              <span className="font-display text-xl">{p.name}</span>
              <span className="ms-auto text-sm">{formatPrice(p.price)}</span>
            </Link>
          ))}
          {data && !results.length && <p>{t("empty")}</p>}
          {results.length > 0 && (
            <Link
              to="/shop"
              search={{ q: query.trim() }}
              onClick={close}
              className="text-link mt-4"
            >
              {t("viewAll")} ({results.length})
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-6">
          {pieceTypes.map((type) => (
            <Link key={type} to="/shop" search={{ type }} onClick={close} className="text-link">
              {t(type)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryLinks({ id, close }: { id: Category; close: () => void }) {
  const { t } = useI18n();
  const { data } = useQuery(productsQuery);
  const styles = [
    ...new Set(
      data
        ?.filter((p) => p.active && p.category === id)
        .map((p) => p.subcategory)
        .filter(Boolean),
    ),
  ];
  return (
    <>
      <Link to="/shop" search={{ c: id }} onClick={close}>
        {t("viewAll")}
      </Link>
      {id === "collections" &&
        pieceTypes.map((type) => (
          <Link key={type} to="/shop" search={{ type }} onClick={close}>
            {t(type)}
          </Link>
        ))}
      {styles.map((sub) => (
        <Link key={sub} to="/shop" search={{ c: id, sub }} onClick={close}>
          {sub}
        </Link>
      ))}
    </>
  );
}

function MobileMenu({ close }: { close: () => void }) {
  const { t, cat } = useI18n();
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState<Category | null>(null);
  return (
    <nav className="p-6">
      <div className="mb-8" onClick={close}>
        <Brand />
      </div>
      <Link to="/shop" onClick={close} className="text-link mb-3">
        {t("allJewellery")}
      </Link>
      {categories.map((c) => (
        <div key={c.id} className="border-b">
          <button
            onClick={() => setOpen(open === c.id ? null : c.id)}
            aria-expanded={open === c.id}
            className="w-full py-4 flex justify-between items-center font-display text-2xl"
          >
            {cat(c.id, c.label)}
            <ChevronDown size={16} className={open === c.id ? "rotate-180" : ""} />
          </button>
          {open === c.id && (
            <div className="grid gap-4 pb-5 text-sm">
              <CategoryLinks id={c.id} close={close} />
            </div>
          )}
        </div>
      ))}
      <div className="grid gap-5 py-6 eyebrow">
        <Link to="/shop" search={{ new: true }} onClick={close}>
          {t("newArrivals")}
        </Link>
        <Link to="/our-story" onClick={close}>
          {t("ourStory")}
        </Link>
        <Link to="/contact" onClick={close}>
          {t("contact")}
        </Link>
        <Link to={user ? "/account" : "/auth"} onClick={close}>
          {user ? t("account") : t("signIn")}
        </Link>
        {isAdmin && (
          <Link to="/admin" onClick={close}>
            {t("admin")}
          </Link>
        )}
        <a href={whatsapp()} className="flex items-center gap-2">
          <WhatsAppIcon />
          {t("chat")}
        </a>
      </div>
      <div className="border-t pt-5 flex">
        <LangSelect />
      </div>
    </nav>
  );
}

function Badge({ n }: { n: number }) {
  return n > 0 ? (
    <span className="absolute -top-0.5 -end-1 bg-foreground text-background text-[10px] size-4 grid place-items-center rounded-full">
      {n}
    </span>
  ) : null;
}

export function Header() {
  const path = useLocation({ select: (location) => location.pathname });
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (path !== "/") return;
    const update = () => setScrolled(window.scrollY > 50);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [path]);
  const { count } = useCart();
  const { slugs } = useWishlist();
  const { user, isAdmin } = useAuth();
  const { t, cat } = useI18n();
  const [mega, setMega] = useState<Category | null>(null);
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const active = categories.find((c) => c.id === mega);
  const close = () => setPanel(null);
  const hide = () => setMega(null);
  useEffect(() => {
    if (!mega) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMega(null);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [mega]);

  if (path === "/checkout" || path === "/cart") {
    const checkout = path === "/checkout";
    return (
      <header className="order-header">
        <div className="masthead-inner">
          <Link
            to={checkout ? "/cart" : "/shop"}
            className="order-back"
            aria-label={checkout ? t("bag") : t("continueShopping")}
          >
            <ArrowLeft className="rtl:rotate-180" size={20} />
            <span>{checkout ? t("bag") : t("continueShopping")}</span>
          </Link>
          <Brand />
          <div className="flex justify-end items-center gap-6">
            <LangSelect />
            <a
              href={whatsapp()}
              aria-label={t("chat")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:block"
            >
              <WhatsAppIcon />
            </a>
          </div>
        </div>
      </header>
    );
  }
  return (
    <>
      <Announcement />
      <header
        className="masthead"
        data-cover={path === "/"}
        data-clear={path === "/" && !scrolled && !mega}
        onMouseLeave={hide}
      >
        <div className="masthead-inner" onMouseEnter={hide}>
          <div className="mast-actions">
            <button
              onClick={() => setPanel("menu")}
              aria-label={t("menu")}
              className="flex lg:hidden"
            >
              <Menu />
            </button>
            <button
              className="flex uppercase"
              onClick={() => setPanel("search")}
              aria-label={t("search")}
            >
              <Search />
              <span className="hidden lg:block">{t("search")}</span>
            </button>
            <div className="hidden lg:block border-s ps-6">
              <LangSelect />
            </div>
          </div>
          <Brand />
          <div className="mast-actions justify-end">
            {isAdmin && (
              <Link to="/admin" className="hidden md:flex">
                {t("admin")}
              </Link>
            )}
            <Link
              to={user ? "/account" : "/auth"}
              aria-label={t("account")}
              className="hidden sm:flex"
            >
              <User />
            </Link>
            <Link to="/wishlist" className="flex" aria-label={t("wishlist")}>
              <Heart />
              <Badge n={slugs.length} />
            </Link>
            <Link to="/cart" className="flex" aria-label={t("bag")}>
              <ShoppingBag />
              <Badge n={count} />
            </Link>
          </div>
        </div>
        <nav className="desktop-nav hidden lg:flex">
          <Link to="/shop" search={{ new: true }} onMouseEnter={hide}>
            {t("newArrivals")}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/shop"
              search={{ c: c.id }}
              data-open={mega === c.id}
              onMouseEnter={() => setMega(c.id)}
              onClick={hide}
            >
              {c.id === "bridal" ? t("bridal") : cat(c.id, c.label)} <ChevronDown size={12} />
            </Link>
          ))}
          <Link to="/our-story" onMouseEnter={hide}>
            {t("ourStory")}
          </Link>
          <Link to="/contact" onMouseEnter={hide}>
            {t("contact")}
          </Link>
        </nav>
        {active && (
          <div
            className="absolute inset-x-0 top-full hidden lg:block bg-background shadow-xl border-t"
            key={active.id}
          >
            <div className="mx-auto max-w-5xl px-8 py-8 grid grid-cols-[1fr_1fr_230px] gap-8 animate-rise">
              <Link
                to="/shop"
                search={{ c: active.id }}
                onClick={hide}
                className="font-display text-4xl"
              >
                {cat(active.id, active.label)}
                <ArrowRight className="mt-4 rtl:rotate-180" />
              </Link>
              <div className="grid content-start gap-3 text-sm [&_a:hover]:text-beige-dark">
                <CategoryLinks id={active.id} close={hide} />
              </div>
              <Link to="/shop" search={{ c: active.id }} onClick={hide}>
                <img
                  src={active.image}
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                  alt={cat(active.id, active.label)}
                  className="aspect-[5/3] w-full object-cover bg-ivory"
                />
              </Link>
            </div>
          </div>
        )}
      </header>
      <Dialog.Root
        open={!!panel}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-sm" />
          <Dialog.Content
            onOpenAutoFocus={(e) => {
              if (panel === "search") {
                e.preventDefault();
                document.getElementById("catalog-search")?.focus();
              }
            }}
            aria-describedby={undefined}
            className={`fixed top-0 z-50 overflow-y-auto bg-background animate-rise ${panel === "menu" ? "start-0 w-[88%] max-w-sm h-[calc(100*var(--dvh))]" : "inset-x-0 max-h-[calc(90*var(--dvh))]"}`}
          >
            <Dialog.Title className="sr-only">{t(panel ?? "menu")}</Dialog.Title>
            <Dialog.Close aria-label={t("close")} className="absolute end-3 top-3 p-3">
              <X size={20} />
            </Dialog.Close>
            {panel === "menu" ? <MobileMenu close={close} /> : <SearchPanel close={close} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
