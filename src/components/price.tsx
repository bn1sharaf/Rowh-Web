import type { Locale } from "@/lib/i18n/config";
import { formatPrice } from "@/lib/money";

export function Price({ price, salePrice, locale, className = "" }: { price: number; salePrice: number | null; locale: Locale; className?: string }) {
  const onSale = salePrice != null && salePrice < price;
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={onSale ? "text-plum-700" : ""}>{formatPrice(onSale ? salePrice! : price, locale)}</span>
      {onSale && (
        <s className="text-[0.85em] text-muted/80" aria-label={locale === "ar" ? `السعر السابق ${formatPrice(price, locale)}` : `Was ${formatPrice(price, locale)}`}>
          {formatPrice(price, locale)}
        </s>
      )}
    </span>
  );
}
