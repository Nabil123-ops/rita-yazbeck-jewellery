import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { ProductCard } from "@/components/site/ProductCard";
import { ArrowLeft, ArrowRight, ArrowUpRight, Gem, Gift, Truck } from "lucide-react";
import { useRef, useState } from "react";
import { pieceTypes } from "@/lib/jewellery";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" },
      {
        name: "description",
        content:
          "Discover fine gold and diamond jewellery for women, men, babies and brides. Cash on delivery.",
      },
      { property: "og:title", content: "Rita Yazbeck Jewellery — Fine Gold & Diamond Jewellery" },
      {
        property: "og:description",
        content:
          "Discover fine gold and diamond jewellery for women, men, babies and brides. Cash on delivery.",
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
    image: "rings",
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

function Campaign() {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(0);
  const start = useRef(0);
  const move = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);
  const current = slides[index]!;
  return (
    <section
      className="campaign"
      aria-label={t("collections")}
      onTouchStart={(e) => {
        start.current = e.touches[0]!.clientX;
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0]!.clientX - start.current;
        if (Math.abs(dx) > 60) move(Math.sign(dx) * (lang === "ar" ? 1 : -1));
      }}
    >
      <img
        key={current.image}
        className={index === 0 ? "campaign-photo" : "campaign-photo still"}
        src={`/editorial/${current.image}.webp`}
        alt=""
        fetchPriority="high"
      />
      <div className="campaign-content" aria-live="polite">
        <div key={current.tag} className="animate-rise">
          <p className="eyebrow campaign-tag">{t(current.tag)}</p>
          <h1>
            {t(current.title)}
            <br />
            <em>{t(current.italic)}</em>
          </h1>
          <Link to="/shop" search={current.search} className="action light">
            {t(current.link)}
            <ArrowRight />
          </Link>
        </div>
      </div>
      <div className="campaign-controls">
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
        <div className="flex gap-2.5">
          <button className="round" aria-label={t("previous")} onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <button className="round" aria-label={t("next")} onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { data: products = [] } = useQuery(productsQuery);
  const arrivals = products.filter((p) => p.is_new && p.active).slice(0, 4);
  const { t } = useI18n();
  return (
    <>
      <Campaign />
      <section className="wrap category-section">
        <h2 className="section-title">{t("shopBy")}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 lg:grid-cols-4 lg:gap-5">
          {pieceTypes.map((type) => (
            <Link key={type} to="/shop" search={{ type }} className="group">
              <div className="category-photo">
                <img src={`/editorial/${type}.webp`} alt="" width="623" height="623" />
              </div>
              <h3 className="flex items-center justify-between text-2xl md:text-3xl mt-3">
                {t(type)}
                <ArrowUpRight size={19} className="text-beige-dark rtl:-scale-x-100" />
              </h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="feature">
        <img src="/editorial/rings.webp" alt="" loading="lazy" />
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
        <section className="wrap py-16 lg:py-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl md:text-5xl">{t("newArrivals")}</h2>
            <Link className="text-link" to="/shop" search={{ new: true }}>
              {t("viewAll")}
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
      <section className="border-t">
        <div className="wrap py-12 grid gap-8 md:grid-cols-3 md:divide-x text-center">
          {(
            [
              [Truck, "cod", t("payment")],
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
