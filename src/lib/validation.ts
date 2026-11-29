import { z } from "zod";

/** Letters (Arabic/Latin), spaces and a few safe marks. No digits-only, no emoji, no markup. */
export const EMBROIDERY_RE = /^[\p{Script=Arabic}A-Za-z][\p{Script=Arabic}A-Za-z0-9 .'\-ـ]*$/u;
export function cleanEmbroidery(s: string) {
  return s.replace(/\s+/g, " ").trim();
}
export function embroideryError(name: string, max: number) {
  const n = cleanEmbroidery(name);
  if (!n) return "اكتبي الاسم المراد تطريزه";
  if ([...n].length > max) return `الحد الأقصى ${max} حرفاً`;
  if (!EMBROIDERY_RE.test(n)) return "استخدمي حروفاً عربية أو إنجليزية فقط";
  return null;
}

export const orderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "الاسم قصير جداً").max(80),
    phone: z.string().trim().min(9).max(20),
    city: z.string().trim().min(2, "اختاري المدينة").max(60),
    district: z.string().trim().min(2, "اكتبي الحي").max(80),
    address: z.string().trim().min(5, "اكتبي العنوان بالتفصيل").max(300),
    notes: z.string().trim().max(500).optional().default(""),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(40),
        variantId: z.string().max(40).nullish(),
        qty: z.number().int().min(1).max(20),
        embroideryName: z.string().max(60).nullish(),
      })
    )
    .min(1, "السلة فارغة")
    .max(30),
  coupon: z.string().trim().max(40).optional(),
  website: z.string().max(0).optional(), // honeypot
});
export type OrderInput = z.infer<typeof orderSchema>;

export const SAUDI_CITIES = ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الظهران", "الأحساء", "القطيف", "الطائف", "تبوك", "بريدة", "عنيزة", "حائل", "أبها", "خميس مشيط", "جازان", "نجران", "الباحة", "ينبع", "الجبيل", "حفر الباطن", "سكاكا", "عرعر", "القريات", "الخرج", "المجمعة", "رابغ", "بيشة", "محايل عسير"];
