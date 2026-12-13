import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { phone, whatsapp } from "@/lib/jewellery";
import { WhatsAppIcon } from "@/components/site/Brand";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Concierge — Rita Yazbeck Jewellery" },
      {
        name: "description",
        content:
          "Speak with the Rita Yazbeck jewellery concierge about orders, sizing and custom designs.",
      },
      { property: "og:title", content: "Contact & Concierge — Rita Yazbeck Jewellery" },
      {
        property: "og:description",
        content:
          "Speak with the Rita Yazbeck jewellery concierge about orders, sizing and custom designs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { t } = useI18n();
  return (
    <section className="feature">
      <img src="/editorial/necklaces.webp" alt="" />
      <div>
        <p className="eyebrow text-beige-dark">{t("concierge")}</p>
        <h1 className="mt-4">{t("contactUs")}</h1>
        <p className="mt-5 leading-7 text-muted-foreground max-w-md">{t("help")}</p>
        <a className="action mt-7" href={whatsapp()} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          {t("chat")}
        </a>
        <p className="mt-7">
          <a href={whatsapp()} dir="ltr">
            {phone}
          </a>
        </p>
        <p className="mt-2 text-sm">
          {t("hours")} · <bdi dir="ltr">10:00 – 19:00</bdi>
        </p>
        <p className="text-sm text-muted-foreground mt-3">{t("payment")}</p>
      </div>
    </section>
  );
}
