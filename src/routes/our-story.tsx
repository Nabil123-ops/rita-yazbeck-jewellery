import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — Rita Yazbeck Jewellery" },
      {
        name: "description",
        content: "The house of Rita Yazbeck: fine gold and diamond jewellery crafted with care.",
      },
      { property: "og:title", content: "Our Story — Rita Yazbeck Jewellery" },
      {
        property: "og:description",
        content: "The house of Rita Yazbeck: fine gold and diamond jewellery crafted with care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Story,
});

function Story() {
  const { t, lang } = useI18n();
  const [title, copy] = {
    en: [
      "A house of gold & light",
      "A first bracelet, a ring chosen together, a pendant worn every day. At Rita Yazbeck Jewellery, we choose and finish each piece with these moments in mind. Our collections bring together 18K and 21K gold and diamonds, with personal touches like an engraved name or a date only you know.",
    ],
    fr: [
      "Une maison d’or et de lumière",
      "Un premier bracelet, une alliance choisie à deux, un pendentif porté chaque jour. Chez Rita Yazbeck, ces moments guident le choix et la finition de chaque bijou. Nos collections associent l’or 18 et 21 carats aux diamants et se personnalisent d’un prénom ou d’une date gravée.",
    ],
    ar: [
      "دار من ذهب ونور",
      "سوار أوّل، خاتم تختارانه معاً أو قلادة ترتدينها كلّ يوم. في مجوهرات ريتا يزبك، نختار كلّ قطعة ونهتم بتفاصيلها من أجل هذه اللحظات. تجمع مجموعاتنا بين الذهب عيار ١٨ و٢١ والألماس، ويمكنكِ إضافة لمستكِ الخاصة بنقش اسم أو تاريخ عزيز عليكِ.",
    ],
  }[lang];
  return (
    <section className="feature">
      <img src="/editorial/gold.webp" className="object-[78%_center]" alt="" />
      <div>
        <p className="eyebrow text-beige-dark">{t("ourStory")}</p>
        <h1 className="mt-4">{title}</h1>
        <p className="mt-6 text-muted-foreground leading-7 max-w-md">{copy}</p>
        <Link to="/shop" className="action mt-8">
          {t("allJewellery")}
        </Link>
      </div>
    </section>
  );
}
