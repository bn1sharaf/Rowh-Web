export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";
export const LOCALE_COOKIE = "lang";

export function isLocale(v: unknown): v is Locale {
  return v === "ar" || v === "en";
}

/** Pick the Arabic or English field of a bilingual record. */
export function pick<T extends Record<string, unknown>>(row: T, base: string, locale: Locale): string {
  const key = `${base}${locale === "ar" ? "Ar" : "En"}`;
  const v = row[key];
  if (typeof v === "string" && v) return v;
  const fallback = row[`${base}Ar`];
  return typeof fallback === "string" ? fallback : "";
}
