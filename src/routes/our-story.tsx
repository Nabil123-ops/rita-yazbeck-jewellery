import { createFileRoute } from "@tanstack/react-router";
import { images } from "@/lib/catalog";
export const Route = createFileRoute("/our-story")({
  head: () => ({ meta: [{ title: "Our Story — Rita Yazbeck Jewellery" }, { name: "description", content: "The house of Rita Yazbeck: fine gold and diamond jewellery crafted with care." }, { property: "og:title", content: "Our Story — Rita Yazbeck Jewellery" }, { property: "og:description", content: "The house of Rita Yazbeck: fine gold and diamond jewellery crafted with care." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => (
    <div className="mx-auto max-w-5xl px-6 py-20 grid md:grid-cols-2 gap-14 items-center">
      <img src={images.earrings} alt="Rita Yazbeck craftsmanship" className="w-full aspect-[4/5] object-cover" />
      <div><p className="eyebrow text-beige-dark">Our Story</p><h1 className="text-5xl mt-4">A house of gold & light</h1><p className="mt-6 text-muted-foreground leading-relaxed">Rita Yazbeck Jewellery was born from a love of gold and the moments it celebrates — engagements, births, anniversaries and everyday elegance. Each piece is selected and finished with the care of a family maison, so that it can be worn today and treasured for generations.</p></div>
    </div>
  ),
});
