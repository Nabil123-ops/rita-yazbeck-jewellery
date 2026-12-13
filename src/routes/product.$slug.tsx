import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Gift, Heart, Maximize2, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, productsQuery } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import * as Dialog from "@radix-ui/react-dialog";
import { whatsapp } from "@/lib/jewellery";
import { WhatsAppIcon } from "@/components/site/Brand";
import { ProductCard } from "@/components/site/ProductCard";
import { PieceImage } from "@/components/site/PieceImage";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const all = await context.queryClient.ensureQueryData(productsQuery);
    const p = all.find((x) => x.slug === params.slug && x.active);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Rita Yazbeck Jewellery` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Unavailable — Rita Yazbeck Jewellery" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { add } = useCart();
  const { slugs, toggle } = useWishlist();
  const { t } = useI18n();
  const saved = slugs.includes(p.slug);
  const { data = [] } = useQuery(productsQuery);
  const related = data
    .filter((other) => other.active && other.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 4);
  const message = `${t("greeting")} ${p.name} (${p.material}).`;
  return (
    <div className="wrap pt-6 pb-16">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 eyebrow text-muted-foreground mb-6"
      >
        <ArrowLeft size={17} className="rtl:rotate-180" /> {t("allJewellery")}
      </Link>
      <div className="grid md:grid-cols-2 gap-8 md:gap-[6vw] items-center">
        <Dialog.Root>
          <Dialog.Trigger aria-label={t("zoom")} className="relative group cursor-zoom-in">
            <PieceImage
              piece={p}
              eager
              className="aspect-square md:aspect-[4/5] max-h-[78svh] w-full"
            />
            <span className="absolute bottom-4 end-4 bg-background rounded-full grid place-items-center size-11">
              <Maximize2 size={18} />
            </span>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/80" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed z-50 inset-4 m-auto max-w-5xl max-h-[90dvh] bg-ivory"
            >
              <Dialog.Title className="sr-only">{p.name}</Dialog.Title>
              <PieceImage piece={p} eager className="w-full h-full full-photo" />
              <Dialog.Close
                aria-label={t("close")}
                className="absolute top-3 end-3 rounded-full p-3 bg-background"
              >
                <X size={20} />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <div className="md:max-w-lg">
          <p className="eyebrow text-beige-dark">{p.material}</p>
          <h1 className="text-[clamp(2.6rem,4.5vw,4.5rem)] leading-[1.04] mt-4">{p.name}</h1>
          <p className="text-xl mt-5">{formatPrice(p.price)}</p>
          <p className="mt-6 pt-6 border-t text-muted-foreground leading-7">{p.description}</p>
          <div className="flex gap-3 mt-8">
            <button
              onClick={() => {
                add(p.slug);
                toast.success(`${p.name} · ${t("added")}`);
              }}
              className="action flex-1"
            >
              {t("addToBag")}
            </button>
            <button
              onClick={() => toggle(p.slug)}
              aria-label={saved ? t("saved") : t("saveWishlist")}
              aria-pressed={saved}
              className="border border-foreground grid place-items-center w-14"
            >
              <Heart size={20} className={saved ? "fill-foreground" : ""} />
            </button>
          </div>
          <a
            href={whatsapp(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-3 justify-center items-center mt-3 py-4 bg-ivory hover:bg-beige text-sm transition-colors"
          >
            <WhatsAppIcon />
            {t("inquire")} · WhatsApp
          </a>
          <ul className="mt-7 space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3 items-center">
              <Truck size={19} />
              {t("payment")}
            </li>
            <li className="flex gap-3 items-center">
              <Gift size={19} />
              {t("giftText")}
            </li>
          </ul>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="section-title">{t("more")}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-9">
            {related.map((item) => (
              <ProductCard key={item.slug} p={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
