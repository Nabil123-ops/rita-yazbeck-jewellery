import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { illustrationFor } from "@/lib/product-images";

export function PieceImage({
  piece,
  className = "",
  eager = false,
  thumbnail = false,
}: {
  piece: Pick<Product, "slug" | "image_url" | "name">;
  className?: string;
  eager?: boolean;
  thumbnail?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const { lang, t } = useI18n();
  const unavailable = {
    en: "Image unavailable",
    fr: "Image indisponible",
    ar: "الصورة غير متوفرة",
  }[lang];
  const preview = illustrationFor(piece.slug, piece.image_url);
  const src = [piece.image_url, preview].find((url) => url && !failed.includes(url));
  const sample = src === preview || src?.startsWith("/media/shop/preview-");
  function markFailed(url: string) {
    setFailed((list) => (list.includes(url) ? list : [...list, url]));
  }
  return (
    <div className={`piece-image relative ${className}`}>
      {!src ? (
        <span role="img" aria-label={unavailable} className="grid justify-items-center gap-3">
          <img src="/editorial/ry-emblem.webp" alt="" className="w-1/3 max-w-14 ry-mark" />
          {!thumbnail && <span className="text-xs text-muted-foreground">{unavailable}</span>}
        </span>
      ) : (
        <>
          <img
            key={src}
            src={src}
            loading={eager ? "eager" : "lazy"}
            alt={sample ? `${piece.name} · ${t("sample")}` : piece.name}
            ref={(img) => {
              if (img?.complete && !img.naturalWidth) markFailed(src);
            }}
            onError={() => markFailed(src)}
          />
          {sample && !thumbnail && <span className="image-caption">{t("sample")}</span>}
        </>
      )}
    </div>
  );
}
