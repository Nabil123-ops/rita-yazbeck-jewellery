import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, formatPrice, type Product } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { ProductCard } from "@/components/site/ProductCard";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Gem,
  Gift,
  Truck,
  Plus,
  X,
  ChevronDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Engraving } from "@/components/site/Engraving";
import * as Dialog from "@radix-ui/react-dialog";
import { PieceImage } from "@/components/site/PieceImage";
import { pieceTypes, matchesType } from "@/lib/jewellery";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" },
      {
        name: "description",
        content:
          "Discover fine gold and diamond jewellery for women, men, babies and brides. Whish Money or cash on delivery in Lebanon. Contact us for worldwide orders.",
      },
      { property: "og:title", content: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" },
      {
        property: "og:description",
        content:
          "Discover fine gold and diamond jewellery for women, men, babies and brides. Whish Money or cash on delivery in Lebanon. Contact us for worldwide orders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const slides = [
  { image: "gold", tag: "edit", title: "gold", italic: "story", link: "explore", search: {} },
  {
    image: "bridal",
    tag: "bridal",
    title: "promise",
    italic: "forever",
    link: "bridalLink",
    search: { c: "bridal" },
  },
  {
    image: "earrings",
    tag: "earrings",
    title: "day",
    italic: "everyday",
    link: "earrings",
    search: { type: "earrings" },
  },
] as const;

function Look({ pieces }: { pieces: Product[] }) {
  const { t } = useI18n();
  if (!pieces.length) return null;
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className="look-trigger"
        onTouchStart={(event) => event.stopPropagation()}
        onTouchEnd={(event) => event.stopPropagation()}
      >
        <div className="look-stack" aria-hidden="true">
          {pieces.slice(0, 3).map((piece) => (
            <PieceImage key={piece.slug} piece={piece} thumbnail />
          ))}
        </div>
        {t("look")}
        <Plus size={18} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="quick-shade" />
        <Dialog.Content className="shop-drawer" aria-describedby={undefined}>
          <div className="drawer-heading">
            <Dialog.Title>{t("inspired")}</Dialog.Title>
            <Dialog.Close aria-label={t("close")}>
              <X />
            </Dialog.Close>
          </div>
          <div className="drawer-scroll">
            {pieces.map((piece) => (
              <Dialog.Close asChild key={piece.slug}>
                <Link to="/product/$slug" params={{ slug: piece.slug }} className="look-piece">
                  <PieceImage piece={piece} className="aspect-square" />
                  <div>
                    <h3>{piece.name}</h3>
                    <p>{piece.material}</p>
                    <bdi dir="ltr">{formatPrice(piece.price)}</bdi>
                  </div>
                  <ArrowRight size={18} className="rtl:rotate-180" />
                </Link>
              </Dialog.Close>
            ))}
          </div>
          <div className="drawer-bottom">
            <Dialog.Close asChild>
              <Link to="/shop" className="action w-full">
                {t("allJewellery")} <ArrowRight />
              </Link>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function discoverCategories() {
  const section = document.getElementById("categories");
  section?.focus({ preventScroll: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
}

function Campaign({ products }: { products: Product[] }) {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(0);
  const start = useRef({ x: 0, y: 0 });
  const move = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);
  const current = slides[index]!;
  const active = products.filter((p) => p.active);
  const inspired =
    current.image === "gold"
      ? (["earrings", "necklaces", "rings"] as const).flatMap((type) =>
          active.filter((p) => matchesType(p, type)).slice(0, 1),
        )
      : active
          .filter((p) =>
            current.image === "bridal" ? p.category === "bridal" : matchesType(p, "earrings"),
          )
          .slice(0, 4);
  return (
    <section
      className="campaign"
      data-image={current.image}
      aria-label={t("collections")}
      onTouchStart={(e) => {
        const touch = e.touches[0]!;
        start.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={(e) => {
        const touch = e.changedTouches[0]!;
        const dx = touch.clientX - start.current.x;
        if (Math.abs(touch.clientY - start.current.y) > Math.abs(dx)) return;
        if (Math.abs(dx) > 60) move(Math.sign(dx) * (lang === "ar" ? 1 : -1));
      }}
    >
      {slides.map((slide, i) => (
        <img
          key={slide.image}
          className={i === 0 ? "campaign-photo" : "campaign-photo still"}
          data-active={i === index}
          src={`/editorial/${slide.image}.webp`}
          alt=""
          fetchPriority={i === 0 ? "high" : "low"}
        />
      ))}
      <div className="campaign-content" aria-live="polite">
        <div key={current.tag} className="campaign-lines">
          <p className="eyebrow campaign-tag">{t(current.tag)}</p>
          <h1>
            {t(current.title)}
            <br />
            <em>{t(current.italic)}</em>
          </h1>
          <div className="campaign-links">
            <Link to="/shop" search={current.search} className="action light">
              {t(current.link)}
              <ArrowRight />
            </Link>
            <Link to="/shop" search={{ new: true }} className="text-link">
              {t("newArrivals")}
            </Link>
          </div>
        </div>
      </div>
      <div className="campaign-controls">
        <div className="campaign-pager">
          <div className="flex gap-2.5">
            <button className="round" aria-label={t("previous")} onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button className="round" aria-label={t("next")} onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
          <div dir="ltr" className="flex items-center gap-3">
            <span>0{index + 1}</span>
            <div className="flex">
              {slides.map((s, i) => (
                <button
                  key={s.image}
                  aria-label={t(s.tag)}
                  aria-pressed={i === index}
                  className="slide-stop"
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <span>0{slides.length}</span>
          </div>
        </div>
        <button className="discover-link" onClick={discoverCategories}>
          {t("discover")} <ChevronDown size={15} />
        </button>
        <Look pieces={inspired} />
      </div>
    </section>
  );
}

function Home() {
  const { data: products = [] } = useQuery(productsQuery);
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-reveal", "shown");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    const sections = document.querySelectorAll<HTMLElement>("main [data-reveal]");
    for (const section of sections) {
      if (section.dataset["reveal"] === "shown") continue;
      if (section.getBoundingClientRect().top < window.innerHeight) {
        section.dataset["reveal"] = "shown";
        continue;
      }
      section.dataset["reveal"] = "pending";
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, [products.length]);
  const arrivals = products.filter((p) => p.is_new && p.active).slice(0, 4);
  const { t } = useI18n();
  return (
    <>
      <Campaign products={products} />
      <section id="categories" tabIndex={-1} className="wrap category-section" data-reveal="">
        <div className="collection-heading">
          <h2>{t("shopBy")}</h2>
          <Link to="/shop" className="text-link">
            {t("viewAll")} <ArrowRight className="rtl:rotate-180" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-3 lg:grid-cols-4 lg:gap-5">
          {pieceTypes.map((type) => (
            <Link key={type} to="/shop" search={{ type }} className="group category-link">
              <div className="category-photo">
                <img src={`/editorial/${type}.webp`} alt="" width="623" height="623" />
              </div>
              <h3 className="flex items-center justify-between text-2xl md:text-3xl mt-3">
                {t(type)}
                <ArrowUpRight size={19} className="rtl:-scale-x-100" />
              </h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="feature bridal-feature" data-reveal="">
        <img src="/editorial/bridal.webp" alt="" loading="lazy" />
        <div>
          <p className="eyebrow text-beige-dark mb-5">{t("bridal")}</p>
          <h2>
            {t("promise")} <em>{t("forever")}</em>
          </h2>
          <p className="leading-7 mt-5 text-muted-foreground max-w-md">{t("bridalText")}</p>
          <Link to="/shop" search={{ c: "bridal" }} className="text-link mt-8">
            {t("bridalLink")}
            <ArrowRight size={18} className="rtl:rotate-180" />
          </Link>
        </div>
      </section>
      {arrivals.length > 0 && (
        <section className="wrap py-16 lg:py-24" data-reveal="">
          <div className="collection-heading">
            <h2 className="text-4xl md:text-5xl">{t("newArrivals")}</h2>
            <Link className="text-link" to="/shop" search={{ new: true }}>
              {t("viewAll")} <ArrowRight className="rtl:rotate-180" />
            </Link>
          </div>
          <div
            className={`grid gap-x-4 gap-y-8 grid-cols-2 ${arrivals.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"}`}
          >
            {arrivals.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </section>
      )}
      <Engraving />
      <section className="border-t">
        <div className="wrap py-12 grid gap-8 md:grid-cols-3 md:divide-x text-center">
          {(
            [
              [Truck, "delivery", t("payment")],
              [Gem, "goldLabel", "18K  ·  21K"],
              [Gift, "gift", t("giftText")],
            ] as const
          ).map(([Icon, label, description]) => (
            <div key={label} className="px-4">
              <Icon className="size-7 mx-auto text-beige-dark" />
              <h3 className="text-2xl mt-3">{t(label)}</h3>
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
