import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery, formatPrice, type Product } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { ProductCard } from "@/components/site/ProductCard";
import { Gem, Gift, Truck, Plus, X } from "lucide-react";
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

function FineArrow() {
  return (
    <svg className="fine-arrow" viewBox="0 0 36 18" fill="none" aria-hidden="true">
      <path
        d="M1 9h33M26 1.5Q29 6.5 34.5 9Q29 11.5 26 16.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
    </svg>
  );
}

function Arrows({
  move,
  first,
  last,
  pieces = false,
}: {
  move: (delta: number) => void;
  first?: boolean;
  last?: boolean;
  pieces?: boolean;
}) {
  const { t } = useI18n();
  const previous = t(pieces ? "previousPiece" : "previous");
  const next = t(pieces ? "nextPiece" : "next");
  return (
    <div className="gallery-arrows">
      {([-1, 1] as const).map((step) => (
        <button
          key={step}
          className="gallery-arrow"
          disabled={step < 0 ? first : last}
          aria-label={step < 0 ? previous : next}
          onClick={() => move(step)}
        >
          <FineArrow />
          <svg className="arrow-orbit" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="29" pathLength="1" fill="none" stroke="currentColor" />
          </svg>
        </button>
      ))}
    </div>
  );
}

function Look({ pieces }: { pieces: Product[] }) {
  const { t } = useI18n();
  if (!pieces.length) return null;
  return (
    <Dialog.Root>
      <Dialog.Trigger className="look-trigger">
        <span className="look-point" aria-hidden="true">
          <Plus size={16} />
        </span>
        <div className="look-stack" aria-hidden="true">
          {pieces.slice(0, 3).map((piece) => (
            <PieceImage key={piece.slug} piece={piece} thumbnail />
          ))}
        </div>
        {t("look")}
        <span className="look-open">
          <Plus size={16} />
        </span>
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
                  <FineArrow />
                </Link>
              </Dialog.Close>
            ))}
          </div>
          <div className="drawer-bottom">
            <Dialog.Close asChild>
              <Link to="/shop" className="action w-full">
                {t("allJewellery")} <FineArrow />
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
  const start = useRef<{ x: number; y: number } | null>(null);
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
        const touch = e.touches[0];
        start.current =
          touch &&
          e.touches.length === 1 &&
          e.target instanceof Element &&
          e.currentTarget.contains(e.target) &&
          !e.target.closest("button, a")
            ? { x: touch.clientX, y: touch.clientY }
            : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        const origin = start.current;
        start.current = null;
        const touch = e.changedTouches[0];
        if (!origin || !touch) return;
        const dx = touch.clientX - origin.x;
        if (Math.abs(touch.clientY - origin.y) > Math.abs(dx)) return;
        if (Math.abs(dx) > 50) move(Math.sign(dx) * (lang === "ar" ? 1 : -1));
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
            <span>{t(current.title)}</span> <em>{t(current.italic)}</em>
          </h1>
          <div className="campaign-links">
            <Link to="/shop" search={current.search} className="action light">
              {t(current.link)}
              <FineArrow />
            </Link>
            <Link to="/shop" search={{ new: true }} className="text-link">
              {t("newArrivals")}
            </Link>
          </div>
        </div>
      </div>
      <div className="campaign-controls">
        <div
          className="campaign-pager"
          onKeyDown={(e) => {
            if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowRight", "ArrowLeft"].includes(e.key))
              return;
            e.preventDefault();
            move((e.key === "ArrowRight") === (lang !== "ar") ? 1 : -1);
          }}
        >
          <Arrows move={move} />
          <div className="campaign-index">
            <span key={index} aria-hidden="true">
              0{index + 1}
            </span>
            <div className="index-track">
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
            <span aria-hidden="true">0{slides.length}</span>
          </div>
        </div>
        <button className="discover-link" onClick={discoverCategories}>
          {t("discover")} <FineArrow />
        </button>
        <Look pieces={inspired} />
      </div>
    </section>
  );
}

function Arrivals({ pieces }: { pieces: Product[] }) {
  const { t, lang } = useI18n();
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ first: true, last: true });

  useEffect(() => {
    const list = rail.current!;
    function update() {
      const offset = Math.abs(list.scrollLeft);
      const first = offset < 2;
      const last = offset + list.clientWidth >= list.scrollWidth - 2;
      setEdges((old) => (first === old.first && last === old.last ? old : { first, last }));
    }
    update();
    const observer = window.ResizeObserver && new ResizeObserver(update);
    observer?.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      observer?.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [pieces.length, lang]);

  function move(delta: number) {
    const list = rail.current!;
    const [first, second] = Array.from(list.children);
    if (!first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    list.scrollBy({
      left: step * delta,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section className="wrap py-16 lg:py-24 arrivals" data-reveal="" aria-label={t("newArrivals")}>
      <div className="collection-heading">
        <h2>{t("newArrivals")}</h2>
        <Link className="text-link" to="/shop" search={{ new: true }}>
          {t("viewAll")} <FineArrow />
        </Link>
      </div>
      <div ref={rail} className="arrival-rail" data-count={pieces.length}>
        {pieces.map((piece) => (
          <ProductCard key={piece.slug} p={piece} />
        ))}
      </div>
      {!(edges.first && edges.last) && <Arrows pieces move={move} {...edges} />}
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
  const arrivals = products.filter((p) => p.is_new && p.active).slice(0, 8);
  const { t } = useI18n();
  return (
    <>
      <Campaign products={products} />
      <section id="categories" tabIndex={-1} className="wrap category-section" data-reveal="">
        <div className="collection-heading">
          <h2>{t("shopBy")}</h2>
          <Link to="/shop" className="text-link">
            {t("viewAll")} <FineArrow />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-3 lg:grid-cols-4 lg:gap-5">
          {pieceTypes.map((type) => (
            <Link key={type} to="/shop" search={{ type }} className="group category-link">
              <div className="category-photo">
                <img src={`/editorial/${type}.webp`} alt="" width="623" height="623" />
              </div>
              <h3 className="flex items-center justify-between">
                {t(type)}
                <span className="category-arrow">
                  <FineArrow />
                </span>
              </h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="feature bridal-feature" data-reveal="">
        <img src="/editorial/bridal.webp" alt="" loading="lazy" />
        <div>
          <p className="eyebrow bridal-label text-beige-dark mb-5">{t("bridal")}</p>
          <h2>
            {t("promise")} <em>{t("forever")}</em>
          </h2>
          <p className="leading-7 mt-5 text-muted-foreground max-w-md">{t("bridalText")}</p>
          <Link to="/shop" search={{ c: "bridal" }} className="text-link mt-8">
            {t("bridalLink")}
            <FineArrow />
          </Link>
        </div>
      </section>
      {arrivals.length > 0 && <Arrivals pieces={arrivals} />}
      <Engraving />
      <section className="border-t house-services" data-reveal="">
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
