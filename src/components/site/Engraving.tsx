import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { whatsapp } from "@/lib/jewellery";
import { WhatsAppIcon } from "./Brand";

export function Engraving() {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const text = name.trim();
  const draft = text ? `${t("engravingMessage")} «${text}»` : t("engravingMessage");
  return (
    <section className="engraving" data-reveal="">
      <figure>
        <img src="/editorial/engraving.webp" loading="lazy" width="960" height="720" alt="" />
        <span dir="auto" style={{ fontSize: `${Math.min(7.6, 54 / Math.max(1, text.length))}cqw` }}>
          {text || "Rita"}
        </span>
        <figcaption>{t("sample")}</figcaption>
      </figure>
      <div className="engraving-copy">
        <p className="eyebrow">{t("concierge")}</p>
        <h2>{t("personal")}</h2>
        <p>{t("engraving")}</p>
        <label>
          <input
            dir="auto"
            aria-label={t("inscription")}
            placeholder={t("inscription")}
            maxLength={12}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <span dir="ltr">{name.length} / 12</span>
        </label>
        <a
          className="action light"
          target="_blank"
          rel="noopener noreferrer"
          href={whatsapp(draft)}
        >
          <WhatsAppIcon />
          {t("consultation")}
        </a>
      </div>
    </section>
  );
}
