import { Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { categories, images } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { phone, whatsapp } from "@/lib/jewellery";
import { Brand, WhatsAppIcon } from "./Brand";

export function Footer() {
  const { t, cat } = useI18n();
  const path = useLocation({ select: (l) => l.pathname });
  const [missing, setMissing] = useState(false);
  return (
    <>
      {["/", "/shop", "/our-story", "/wishlist"].includes(path) && (
        <a
          href={whatsapp()}
          className="chat-button"
          title={t("chat")}
          aria-label={t("chat")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon size={26} />
        </a>
      )}
      <footer className="site-footer">
        <div className="wrap grid grid-cols-2 gap-x-5 gap-y-10 py-12 md:grid-cols-4 md:py-16">
          <div className="col-span-2 md:col-span-1">
            {missing ? (
              <Brand />
            ) : (
              <Link to="/">
                <img
                  src={images.logo}
                  loading="lazy"
                  alt="Rita Yazbeck Jewellery"
                  className="w-44 mix-blend-multiply"
                  onError={() => setMissing(true)}
                />
              </Link>
            )}
          </div>
          <div className="grid content-start gap-3">
            <h2 className="eyebrow">{t("allJewellery")}</h2>
            {categories.map((c) => (
              <Link key={c.id} to="/shop" search={{ c: c.id }}>
                {cat(c.id, c.label)}
              </Link>
            ))}
          </div>
          <div className="grid content-start gap-3">
            <h2 className="eyebrow">Rita Yazbeck</h2>
            <Link to="/our-story">{t("ourStory")}</Link>
            <Link to="/contact">{t("contact")}</Link>
            <Link to="/wishlist">{t("wishlist")}</Link>
            <Link to="/account">{t("account")}</Link>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h2 className="eyebrow">{t("concierge")}</h2>
            <p className="leading-6 mt-3 mb-4">{t("help")}</p>
            <a
              className="inline-flex items-center gap-2"
              aria-label={`WhatsApp ${phone}`}
              href={whatsapp()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              <bdi dir="ltr">{phone}</bdi>
            </a>
          </div>
        </div>
        <div className="wrap border-t border-foreground/15 flex flex-wrap items-center gap-3 justify-between py-6 text-xs">
          <span dir="ltr">© {new Date().getFullYear()} Rita Yazbeck Jewellery</span>
          <span>{t("cod")}</span>
        </div>
      </footer>
    </>
  );
}
