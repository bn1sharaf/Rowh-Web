import type { Locale } from "./i18n/config";

/** Prices are stored in halalas. */
export function formatPrice(halalas: number, locale: Locale) {
  const value = halalas / 100;
  const n = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return locale === "ar" ? `${n} ر.س` : `SAR ${n}`;
}
