import { useI18n } from "@/lib/i18n";
import { whatsapp } from "@/lib/jewellery";
import { WhatsAppIcon } from "./Brand";

export function OrderHelp() {
  const { t } = useI18n();
  return (
    <a className="order-help" target="_blank" rel="noopener noreferrer" href={whatsapp()}>
      <WhatsAppIcon size={22} />
      <span>{t("orderHelp")}</span>
    </a>
  );
}
