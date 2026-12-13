import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";

export function PieceImage({
  piece,
  className = "",
  eager = false,
}: {
  piece: Product;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState("");
  const { lang } = useI18n();
  const unavailable = {
    en: "Image unavailable",
    fr: "Image indisponible",
    ar: "الصورة غير متوفرة",
  }[lang];
  return (
    <div className={`piece-image ${className}`}>
      {failed === piece.image_url ? (
        <span role="img" aria-label={unavailable} className="grid justify-items-center gap-3">
          <img src="/favicon.png" alt="" className="w-1/3 max-w-14 mix-blend-multiply" />
          <span className="text-xs text-muted-foreground">{unavailable}</span>
        </span>
      ) : (
        <img
          src={piece.image_url}
          loading={eager ? "eager" : "lazy"}
          alt={piece.name}
          onError={() => setFailed(piece.image_url)}
        />
      )}
    </div>
  );
}
