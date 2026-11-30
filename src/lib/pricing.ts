import "server-only";
import { prisma } from "./db";
import { pick, type Locale } from "./i18n/config";
import { getSettings, shippingFor } from "./settings";
import { cartLineSchema, type CartLineInput } from "./validation";

export type PricedLine = {
  key: string;
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  nameAr: string;
  nameEn: string;
  variantName: string | null;
  variantNameAr: string | null;
  variantNameEn: string | null;
  sku: string;
  image: string | null;
  unitPrice: number;
  embroideryName: string | null;
  embroideryPrice: number;
  quantity: number;
  lineTotal: number;
  available: number;
  problem: null | "unavailable" | "stock";
};

export type CouponError = "invalid" | "expired" | "minOrder" | "used";

export type PricedCart = {
  lines: PricedLine[];
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  discount: number;
  coupon: { code: string; label: string } | null;
  couponError: CouponError | null;
  couponMinOrder: number;
  total: number;
};

/** Checks a coupon against the cart subtotal. Returns the discount in halalas or why it can't be used. */
export async function evaluateCoupon(code: string | null | undefined, subtotal: number) {
  const c = code?.trim().toUpperCase();
  if (!c) return { discount: 0, coupon: null, error: null as CouponError | null, minOrder: 0 };
  const row = await prisma.coupon.findUnique({ where: { code: c } });
  if (!row || !row.active) return { discount: 0, coupon: null, error: "invalid" as const, minOrder: 0 };
  if (row.expiresAt && row.expiresAt < new Date()) return { discount: 0, coupon: null, error: "expired" as const, minOrder: 0 };
  if (row.usageLimit != null && row.usedCount >= row.usageLimit) return { discount: 0, coupon: null, error: "used" as const, minOrder: 0 };
  if (subtotal < row.minOrder) return { discount: 0, coupon: null, error: "minOrder" as const, minOrder: row.minOrder };
  const raw = row.type === "PERCENT" ? Math.round((subtotal * Math.min(100, row.value)) / 100) : row.value;
  const discount = Math.max(0, Math.min(subtotal, raw));
  const label = row.type === "PERCENT" ? `${row.value}%` : "";
  return { discount, coupon: { code: row.code, label, id: row.id }, error: null, minOrder: row.minOrder };
}

export function lineKey(l: { productId: string; variantId?: string | null; embroideryName?: string | null }) {
  return [l.productId, l.variantId ?? "", (l.embroideryName ?? "").trim()].join("|");
}

/**
 * Prices a cart from the database. Prices in the browser are never trusted:
 * the cart page, checkout and order creation all go through this function.
 */
export async function priceCart(input: CartLineInput[], locale: Locale, couponCode?: string | null): Promise<PricedCart> {
  const lines = input
    .map((l) => cartLineSchema.safeParse(l))
    .filter((r) => r.success)
    .map((r) => r.data);
  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: true },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const priced: PricedLine[] = [];
  for (const l of lines) {
    const p = byId.get(l.productId);
    if (!p) continue;
    const variant = l.variantId ? p.variants.find((v) => v.id === l.variantId && v.active) : null;
    const base = p.salePrice != null && p.salePrice < p.price ? p.salePrice : p.price;
    const unitPrice = base + (variant?.priceDelta ?? 0);
    const embroideryName = p.embroideryEnabled && l.embroideryName ? l.embroideryName.trim() : null;
    const embroideryPrice = embroideryName ? p.embroideryPrice : 0;
    const available = variant ? variant.stock : p.stock;
    const needsVariant = p.variants.some((v) => v.active) && !variant;
    let problem: PricedLine["problem"] = null;
    if (!p.active || needsVariant || (l.variantId && !variant)) problem = "unavailable";
    else if (available < l.quantity) problem = "stock";
    priced.push({
      key: lineKey(l),
      productId: p.id,
      variantId: variant?.id ?? null,
      slug: p.slug,
      name: pick(p, "name", locale),
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      variantName: variant ? pick(variant, "name", locale) : null,
      variantNameAr: variant?.nameAr ?? null,
      variantNameEn: variant?.nameEn ?? null,
      sku: variant?.sku ?? p.sku,
      image: p.images[0]?.url ?? null,
      unitPrice,
      embroideryName,
      embroideryPrice,
      quantity: l.quantity,
      lineTotal: (unitPrice + embroideryPrice) * l.quantity,
      available,
      problem,
    });
  }

  const settings = await getSettings();
  const subtotal = priced.filter((l) => !l.problem || l.problem === "stock").reduce((s, l) => s + l.lineTotal, 0);
  const shippingFee = shippingFor(subtotal, settings);
  const c = await evaluateCoupon(couponCode, subtotal);
  return {
    lines: priced,
    subtotal,
    shippingFee,
    freeShippingThreshold: settings.freeShippingThreshold,
    discount: c.discount,
    coupon: c.coupon ? { code: c.coupon.code, label: c.coupon.label } : null,
    couponError: c.error,
    couponMinOrder: c.minOrder,
    total: subtotal - c.discount + shippingFee,
  };
}
