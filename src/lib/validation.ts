import { z } from "zod";

/** Letters (any script), spaces, and a few name punctuation marks. */
export const EMBROIDERY_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} '’.-]*$/u;

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().max(64).nullish(),
  quantity: z.number().int().min(1).max(20),
  embroideryName: z
    .string()
    .trim()
    .max(40)
    .regex(EMBROIDERY_PATTERN)
    .nullish()
    .or(z.literal("")),
});
export type CartLineInput = z.infer<typeof cartLineSchema>;

/** Saudi mobile: 05XXXXXXXX, 5XXXXXXXX, +9665XXXXXXXX or 009665XXXXXXXX. */
export function normaliseSaudiPhone(raw: string): string | null {
  const digits = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\d+]/g, "");
  const m = digits.match(/^(?:\+?966|00966|0)?(5\d{8})$/);
  return m ? `+966${m[1]}` : null;
}

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "name").max(80, "name"),
  phone: z
    .string()
    .trim()
    .refine((v) => normaliseSaudiPhone(v) !== null, "phone"),
  city: z.string().trim().min(2, "city").max(60, "city"),
  district: z.string().trim().min(2, "district").max(80, "district"),
  address: z.string().trim().min(6, "address").max(300, "address"),
  notes: z.string().trim().max(500).optional().default(""),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;
